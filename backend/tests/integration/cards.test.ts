import request from "supertest";
import { describe, expect, it } from "vitest";
import { app } from "../../src/app";

describe("Cards & Carts module (/api/v1/cards, /api/v1/cart)", () => {
  it("lists seeded card products publicly and protects user routes with 401", async () => {
    const listRes = await request(app).get("/api/v1/cards");
    expect(listRes.status).toBe(200);
    expect(Array.isArray(listRes.body.items)).toBe(true);
    expect(listRes.body.items.length).toBeGreaterThanOrEqual(1);

    const cardId = listRes.body.items[0].id as number;
    const detailRes = await request(app).get(`/api/v1/cards/${cardId}`);
    expect(detailRes.status).toBe(200);
    expect(detailRes.body.id).toBe(cardId);

    const notFoundRes = await request(app).get("/api/v1/cards/999999");
    expect(notFoundRes.status).toBe(404);

    const issuedNoAuth = await request(app).get("/api/v1/cards/issued");
    expect(issuedNoAuth.status).toBe(401);

    const cartNoAuth = await request(app).get("/api/v1/cart");
    expect(cartNoAuth.status).toBe(401);
  });

  it("supports pre-check, card application, duplicate conflict, and dynamic cart CRUD with ownership checks", async () => {
    const ts = Date.now();
    const userARes = await request(app).post("/api/v1/auth/register").send({
      full_name: "Cards User A",
      email: `cards.a.${ts}@auraluxe.com`,
      password: "Password@123",
    });
    expect(userARes.status).toBe(201);
    const tokenA = userARes.body.access_token as string;

    const userBRes = await request(app).post("/api/v1/auth/register").send({
      full_name: "Cards User B",
      email: `cards.b.${ts}@auraluxe.com`,
      password: "Password@123",
    });
    expect(userBRes.status).toBe(201);
    const tokenB = userBRes.body.access_token as string;

    const listRes = await request(app).get("/api/v1/cards?sort=fee_asc");
    expect(listRes.status).toBe(200);
    const cardId = listRes.body.items[0].id as number;

    // Pre-check (200)
    const preRes = await request(app)
      .post("/api/v1/cards/pre-check")
      .set("Authorization", `Bearer ${tokenA}`)
      .send({ card_product_id: cardId, declared_income: 5000000 });
    expect(preRes.status).toBe(200);
    expect(preRes.body.eligible).toBe(true);
    expect(preRes.body.preapproved_limit_inr).toBeGreaterThan(0);

    // Apply (201) + duplicate block (409)
    const applyRes = await request(app)
      .post("/api/v1/cards/applications")
      .set("Authorization", `Bearer ${tokenA}`)
      .send({ card_product_id: cardId, declared_income: 5000000 });
    expect(applyRes.status).toBe(201);

    const dupRes = await request(app)
      .post("/api/v1/cards/applications")
      .set("Authorization", `Bearer ${tokenA}`)
      .send({ card_product_id: cardId, declared_income: 5000000 });
    expect(dupRes.status).toBe(409);

    const appsRes = await request(app)
      .get("/api/v1/cards/applications")
      .set("Authorization", `Bearer ${tokenA}`);
    expect(appsRes.status).toBe(200);
    expect(appsRes.body.length).toBeGreaterThanOrEqual(2);

    // Cart CRUD
    const addRes = await request(app)
      .post("/api/v1/cart/items")
      .set("Authorization", `Bearer ${tokenA}`)
      .send({
        product_sku: "AURA-CARD-SLEEVE",
        product_name: "Obsidian Card Sleeve",
        unit_price: 12900,
        quantity: 2,
      });
    expect(addRes.status).toBe(201);
    const itemId = addRes.body.id as number;

    // Cross-user IDOR guard (403)
    const idorRes = await request(app)
      .patch(`/api/v1/cart/items/${itemId}`)
      .set("Authorization", `Bearer ${tokenB}`)
      .send({ quantity: 5 });
    expect(idorRes.status).toBe(403);

    // Update qty (200)
    const updRes = await request(app)
      .patch(`/api/v1/cart/items/${itemId}`)
      .set("Authorization", `Bearer ${tokenA}`)
      .send({ quantity: 3 });
    expect(updRes.status).toBe(200);
    expect(updRes.body.quantity).toBe(3);

    // Get cart (200 + server-computed subtotal)
    const getCartRes = await request(app)
      .get("/api/v1/cart")
      .set("Authorization", `Bearer ${tokenA}`);
    expect(getCartRes.status).toBe(200);
    expect(getCartRes.body.item_count).toBe(3);
    expect(getCartRes.body.subtotal).toBe("38700.00");

    // Delete item (204)
    const delRes = await request(app)
      .delete(`/api/v1/cart/items/${itemId}`)
      .set("Authorization", `Bearer ${tokenA}`);
    expect(delRes.status).toBe(204);
  });
});
