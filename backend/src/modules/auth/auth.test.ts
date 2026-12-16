import request from "supertest";
import { afterEach, describe, expect, it, vi } from "vitest";
import { app } from "../../app";
import { UnauthorizedError } from "../../core/exceptions";
import * as security from "../../core/security";

describe("Auth module", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("registers, logs in, refreshes, and fetches /me", async () => {
    const reg = await request(app).post("/api/v1/auth/register").send({
      full_name: "Kiran Shivu",
      email: "kiran.test@auraluxe.com",
      password: "Password123",
    });
    expect(reg.status).toBe(201);
    const { access_token: accessToken, refresh_token: refreshToken } = reg.body;
    expect(accessToken).toBeTruthy();
    expect(refreshToken).toBeTruthy();

    const dup = await request(app).post("/api/v1/auth/register").send({
      full_name: "Kiran Shivu",
      email: "kiran.test@auraluxe.com",
      password: "Password123",
    });
    expect(dup.status).toBe(409);

    const loginRes = await request(app).post("/api/v1/auth/login").send({
      email: "kiran.test@auraluxe.com",
      password: "Password123",
    });
    expect(loginRes.status).toBe(200);
    expect(loginRes.body.access_token).toBeTruthy();

    const meRes = await request(app)
      .get("/api/v1/auth/me")
      .set("Authorization", `Bearer ${accessToken}`);
    expect(meRes.status).toBe(200);
    expect(meRes.body.email).toBe("kiran.test@auraluxe.com");

    const noAuth = await request(app).get("/api/v1/auth/me");
    expect(noAuth.status).toBe(401);

    const wrongType = await request(app)
      .get("/api/v1/auth/me")
      .set("Authorization", `Bearer ${refreshToken}`);
    expect(wrongType.status).toBe(401);

    const refRes = await request(app)
      .post("/api/v1/auth/refresh")
      .send({ refresh_token: refreshToken });
    expect(refRes.status).toBe(200);
    expect(refRes.body.access_token).toBeTruthy();

    const badRef = await request(app)
      .post("/api/v1/auth/refresh")
      .send({ refresh_token: accessToken });
    expect(badRef.status).toBe(401);

    const badLogin = await request(app).post("/api/v1/auth/login").send({
      email: "kiran.test@auraluxe.com",
      password: "wrong",
    });
    expect(badLogin.status).toBe(401);
  });

  it("supports seeded admin login, verified SSO id_token, and validation", async () => {
    const seeded = await request(app).post("/api/v1/auth/login").send({
      email: "client@auraluxe.com",
      password: "StrongPassword123",
    });
    expect(seeded.status).toBe(200);

    vi.spyOn(security, "verifySsoIdToken").mockResolvedValueOnce({
      email: "sso.patron@auraluxe.com",
    });

    const ssoOk = await request(app).post("/api/v1/auth/sso").send({
      provider: "google",
      id_token: "mock-valid-google-id-token",
    });
    expect(ssoOk.status).toBe(200);
    expect(ssoOk.body.access_token).toBeTruthy();

    vi.spyOn(security, "verifySsoIdToken").mockRejectedValueOnce(
      new UnauthorizedError("Invalid Google ID token.")
    );
    const ssoInvalidToken = await request(app).post("/api/v1/auth/sso").send({
      provider: "google",
      id_token: "forged-token",
    });
    expect(ssoInvalidToken.status).toBe(401);

    const ssoBadProvider = await request(app).post("/api/v1/auth/sso").send({
      provider: "unknown",
      id_token: "mock-token",
    });
    expect(ssoBadProvider.status).toBe(422);

    const shortPw = await request(app).post("/api/v1/auth/register").send({
      full_name: "Short Pw",
      email: "short@auraluxe.com",
      password: "123",
    });
    expect(shortPw.status).toBe(422);
  });
});
