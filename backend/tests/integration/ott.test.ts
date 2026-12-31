import request from "supertest";
import { describe, expect, it } from "vitest";
import { app } from "../../src/app";

async function loginDemo(): Promise<string> {
  const loginRes = await request(app).post("/api/v1/auth/login").send({
    email: "client@auraluxe.com",
    password: "StrongPassword123",
  });
  expect(loginRes.status).toBe(200);
  return loginRes.body.access_token as string;
}

describe("OTT Subscriptions, Products, Cart & Checkout APIs", () => {
  it("serves dynamic OTT catalog with plans, bundles, add-ons, and featured coupon", async () => {
    const res = await request(app).get("/api/v1/ott/catalog?cycle=yearly&category=all");
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.plans.length).toBe(6);
    expect(res.body.data.bundles.length).toBe(2);
    expect(res.body.data.addons.length).toBe(2);
    expect(res.body.data.featured_coupon.code).toBe("PATRON_ELITE_10");
    expect(res.body.data.plans[0].name).toBe("Bloomberg Professional");
    expect(res.body.data.plans[0].active_price).toBe(165000);

    const intelRes = await request(app).get(
      "/api/v1/ott/catalog?cycle=monthly&category=intelligence"
    );
    expect(intelRes.status).toBe(200);
    expect(intelRes.body.data.plans.length).toBe(3);
    expect(intelRes.body.data.plans[0].active_price).toBe(17188);

    const productsRes = await request(app).get(
      "/api/v1/products?category=ott&type=plan&suiteCategory=media"
    );
    expect(productsRes.status).toBe(200);
    expect(productsRes.body.data.length).toBe(3);
  });

  it("protects user-scoped OTT and cart endpoints with 401", async () => {
    const [summaryRes, subsRes, cartRes, checkoutRes] = await Promise.all([
      request(app).get("/api/v1/ott/summary"),
      request(app).get("/api/v1/ott/subscriptions"),
      request(app).get("/api/v1/cart"),
      request(app).post("/api/v1/orders/ott-checkout").send({ productId: 1 }),
    ]);

    expect(summaryRes.status).toBe(401);
    expect(subsRes.status).toBe(401);
    expect(cartRes.status).toBe(401);
    expect(checkoutRes.status).toBe(401);
  });

  it("returns header summary (assigned seats, active cards, cart count) and subscriptions", async () => {
    const token = await loginDemo();

    const summaryRes = await request(app)
      .get("/api/v1/ott/summary")
      .set("Authorization", `Bearer ${token}`);
    expect(summaryRes.status).toBe(200);
    expect(summaryRes.body.data.assigned_seats).toBe(24);
    expect(summaryRes.body.data.active_cards_count).toBe(2);
    expect(summaryRes.body.data.cart_items_count).toBe(3);
    expect(summaryRes.body.data.vault_direct_debit.enabled).toBe(true);

    const subsRes = await request(app)
      .get("/api/v1/ott/subscriptions")
      .set("Authorization", `Bearer ${token}`);
    expect(subsRes.status).toBe(200);
    expect(subsRes.body.data.length).toBe(4);

    const subId = subsRes.body.data[0].id as number;
    const toggleRes = await request(app)
      .patch(`/api/v1/ott/subscriptions/${subId}/auto-renew`)
      .set("Authorization", `Bearer ${token}`)
      .send({ auto_renew: false });
    expect(toggleRes.status).toBe(200);
    expect(toggleRes.body.data.auto_renew).toBe(false);
  });

  it("validates coupons and computes dynamic Custody Ledger Order Summary quote", async () => {
    const token = await loginDemo();
    const catalogRes = await request(app).get("/api/v1/ott/catalog?cycle=yearly");
    const bloomberg = catalogRes.body.data.plans.find(
      (p: { sku: string }) => p.sku === "OTT-BBG-PRO"
    );
    const addonIds = catalogRes.body.data.addons.map((a: { id: number }) => a.id);

    const couponRes = await request(app)
      .post("/api/v1/ott/coupons/validate")
      .set("Authorization", `Bearer ${token}`)
      .send({ code: "PATRON_ELITE_10", productId: bloomberg.id, billingCycle: "yearly" });
    expect(couponRes.status).toBe(200);
    expect(couponRes.body.data.discount_inr).toBe(16500);

    const badCouponRes = await request(app)
      .post("/api/v1/ott/coupons/validate")
      .set("Authorization", `Bearer ${token}`)
      .send({ code: "DOES_NOT_EXIST", productId: bloomberg.id, billingCycle: "yearly" });
    expect(badCouponRes.status).toBe(404);

    const quoteRes = await request(app)
      .post("/api/v1/cart/quote")
      .set("Authorization", `Bearer ${token}`)
      .send({
        productId: bloomberg.id,
        billingCycle: "yearly",
        addonIds,
        couponCode: "PATRON_ELITE_10",
      });

    expect(quoteRes.status).toBe(200);
    expect(quoteRes.body.data.breakdown).toMatchObject({
      base_subtotal_inr: 165000,
      addons_inr: 8500,
      discount_inr: 16500,
      grand_total_inr: 157000,
    });
  });

  it("supports cart CRUD with server-side pricing", async () => {
    const token = await loginDemo();
    const catalogRes = await request(app).get("/api/v1/ott/catalog?cycle=yearly");
    const apple = catalogRes.body.data.plans.find(
      (p: { sku: string }) => p.sku === "OTT-APPLE-ONE"
    );

    const addRes = await request(app)
      .post("/api/v1/cart")
      .set("Authorization", `Bearer ${token}`)
      .send({ productId: apple.id, billingCycle: "yearly", quantity: 1 });
    expect(addRes.status).toBe(201);
    const addedItem = addRes.body.data.items.find(
      (i: { product_sku: string }) => i.product_sku === "OTT-APPLE-ONE:YEARLY"
    );
    expect(addedItem).toBeDefined();
    expect(addedItem.unit_price).toBe("36500.00");

    const patchRes = await request(app)
      .patch(`/api/v1/cart/${addedItem.id}`)
      .set("Authorization", `Bearer ${token}`)
      .send({ quantity: 2 });
    expect(patchRes.status).toBe(200);

    const delRes = await request(app)
      .delete(`/api/v1/cart/${addedItem.id}`)
      .set("Authorization", `Bearer ${token}`);
    expect(delRes.status).toBe(200);
    expect(
      delRes.body.data.items.find(
        (i: { id: number }) => i.id === addedItem.id
      )
    ).toBeUndefined();
  });

  it("completes OTT checkout transactionally and updates assigned seats", async () => {
    const token = await loginDemo();
    const catalogRes = await request(app).get("/api/v1/ott/catalog?cycle=yearly");
    const netflix = catalogRes.body.data.plans.find(
      (p: { sku: string }) => p.sku === "OTT-NFLX-DSNY"
    );
    const addonIds = catalogRes.body.data.addons.map((a: { id: number }) => a.id);

    const checkoutRes = await request(app)
      .post("/api/v1/orders/ott-checkout")
      .set("Authorization", `Bearer ${token}`)
      .send({
        productId: netflix.id,
        billingCycle: "yearly",
        addonIds,
        couponCode: "PATRON_ELITE_10",
      });

    expect(checkoutRes.status).toBe(201);
    expect(checkoutRes.body.data.order.status).toBe("active");
    expect(checkoutRes.body.data.subscription.seats).toBe(4);
    expect(checkoutRes.body.data.assigned_seats_total).toBe(28);
    expect(checkoutRes.body.data.order.total_inr).toBe(25149);

    const bespokeRes = await request(app)
      .post("/api/v1/ott/bespoke-request")
      .set("Authorization", `Bearer ${token}`)
      .send({ notes: "Need 50 seats", estimatedSeats: 50 });
    expect(bespokeRes.status).toBe(201);
    expect(bespokeRes.body.data.reference).toMatch(/^BSQ-/);
  });
});
