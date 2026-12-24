import request from "supertest";
import { describe, expect, it } from "vitest";
import { app } from "../../src/app";

describe("Dashboard module (GET /api/v1/dashboard)", () => {
  it("rejects unauthenticated requests with 401", async () => {
    const res = await request(app).get("/api/v1/dashboard");
    expect(res.status).toBe(401);
  });

  it("returns seeded KPIs, membership, spending analytics, and paginated activity", async () => {
    const loginRes = await request(app).post("/api/v1/auth/login").send({
      email: "client@auraluxe.com",
      password: "StrongPassword123",
    });
    expect(loginRes.status).toBe(200);
    const token = loginRes.body.access_token as string;

    const dashRes = await request(app)
      .get("/api/v1/dashboard")
      .set("Authorization", `Bearer ${token}`);

    expect(dashRes.status).toBe(200);
    expect(dashRes.body.total_balance).toBe("276800.00");
    expect(dashRes.body.currency).toBe("INR");
    expect(dashRes.body.active_cards).toBe(2);
    expect(dashRes.body.cart_items).toBe(3);
    expect(dashRes.body.membership).toMatchObject({
      tier_code: "standard",
      tier_name: "Standard",
    });
    expect(Array.isArray(dashRes.body.spending_analytics)).toBe(true);
    expect(dashRes.body.spending_analytics.length).toBeGreaterThan(0);
    expect(dashRes.body.recent_activity.length).toBe(4);
    expect(dashRes.body.pagination).toEqual({ total: 4, limit: 10, offset: 0 });

    const filteredRes = await request(app)
      .get("/api/v1/dashboard?category=Merchant&limit=1&offset=0")
      .set("Authorization", `Bearer ${token}`);
    expect(filteredRes.status).toBe(200);
    expect(filteredRes.body.recent_activity.length).toBe(1);
    expect(filteredRes.body.recent_activity[0].category).toBe("Merchant");
    expect(filteredRes.body.pagination).toEqual({ total: 2, limit: 1, offset: 0 });

    const invalidRes = await request(app)
      .get("/api/v1/dashboard?category=InvalidCategory")
      .set("Authorization", `Bearer ${token}`);
    expect(invalidRes.status).toBe(422);
  });
});
