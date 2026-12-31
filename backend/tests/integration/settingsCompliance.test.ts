import request from "supertest";
import { describe, expect, it } from "vitest";
import { app } from "../../src/app";

describe("Settings & Compliance module (/api/v1/settings, /api/v1/compliance)", () => {
  it("rejects unauthenticated requests with 401", async () => {
    expect((await request(app).get("/api/v1/settings")).status).toBe(401);
    expect((await request(app).get("/api/v1/compliance/alerts")).status).toBe(401);
    expect((await request(app).get("/api/v1/compliance/preferences")).status).toBe(401);
  });

  it("rotates API keys securely, manages mandates, toggles focus/channels, and enforces IDOR guards", async () => {
    const ts = Date.now();
    const userARes = await request(app).post("/api/v1/auth/register").send({
      full_name: "Settings User A",
      email: `set.a.${ts}@auraluxe.com`,
      password: "Password@123",
    });
    expect(userARes.status).toBe(201);
    const tokenA = userARes.body.access_token as string;

    const userBRes = await request(app).post("/api/v1/auth/register").send({
      full_name: "Settings User B",
      email: `set.b.${ts}@auraluxe.com`,
      password: "Password@123",
    });
    expect(userBRes.status).toBe(201);
    const tokenB = userBRes.body.access_token as string;

    // Rotate API key -> returns plaintext secret ONCE
    const rotateRes = await request(app)
      .post("/api/v1/settings/api-keys/rotate")
      .set("Authorization", `Bearer ${tokenA}`);
    expect(rotateRes.status).toBe(200);
    expect(rotateRes.body.secret_key.startsWith("sk_live_")).toBe(true);

    // GET /settings -> returns masked secret only (never plaintext)
    const getSettingsRes = await request(app)
      .get("/api/v1/settings")
      .set("Authorization", `Bearer ${tokenA}`);
    expect(getSettingsRes.status).toBe(200);
    expect(getSettingsRes.body.secretMasked).toContain("••••••••");
    expect(getSettingsRes.body.secret_key).toBeUndefined();

    // Mandate CRUD + IDOR guard
    const mandateRes = await request(app)
      .post("/api/v1/settings/mandates")
      .set("Authorization", `Bearer ${tokenA}`)
      .send({
        payee_name: "Tata Power Mumbai",
        mandate_type: "bbps_sweep",
        limit_inr: 150000,
        frequency: "per_bill",
      });
    expect(mandateRes.status).toBe(201);
    const mandateId = mandateRes.body.id as number;

    const idorMandate = await request(app)
      .patch(`/api/v1/settings/mandates/${mandateId}`)
      .set("Authorization", `Bearer ${tokenB}`)
      .send({ status: "paused" });
    expect(idorMandate.status).toBe(403);

    const pauseRes = await request(app)
      .patch(`/api/v1/settings/mandates/${mandateId}`)
      .set("Authorization", `Bearer ${tokenA}`)
      .send({ status: "paused", limit_inr: 120000 });
    expect(pauseRes.status).toBe(200);
    expect(pauseRes.body.status).toBe("paused");
    expect(pauseRes.body.limit_inr).toBe(120000);

    // Compliance preferences & channels + IDOR guard
    const prefsRes = await request(app)
      .get("/api/v1/compliance/preferences")
      .set("Authorization", `Bearer ${tokenA}`);
    expect(prefsRes.status).toBe(200);
    expect(prefsRes.body.channels.length).toBe(4);
    const channelId = prefsRes.body.channels[0].id as number;

    const focusRes = await request(app)
      .patch("/api/v1/compliance/preferences")
      .set("Authorization", `Bearer ${tokenA}`)
      .send({ focus_mode: true });
    expect(focusRes.status).toBe(200);
    expect(focusRes.body.focus_mode).toBe(true);

    const idorChan = await request(app)
      .patch(`/api/v1/compliance/channels/${channelId}`)
      .set("Authorization", `Bearer ${tokenB}`)
      .send({ is_enabled: false });
    expect(idorChan.status).toBe(403);

    const toggleChan = await request(app)
      .patch(`/api/v1/compliance/channels/${channelId}`)
      .set("Authorization", `Bearer ${tokenA}`)
      .send({ is_enabled: false });
    expect(toggleChan.status).toBe(200);
    expect(toggleChan.body.is_enabled).toBe(false);

    // Alerts & history
    const alertsRes = await request(app)
      .get("/api/v1/compliance/alerts")
      .set("Authorization", `Bearer ${tokenA}`);
    expect(alertsRes.status).toBe(200);
    expect(Array.isArray(alertsRes.body.items)).toBe(true);

    const historyRes = await request(app)
      .get("/api/v1/compliance/history")
      .set("Authorization", `Bearer ${tokenA}`);
    expect(historyRes.status).toBe(200);
    expect(historyRes.body.length).toBeGreaterThanOrEqual(3);
  });
});
