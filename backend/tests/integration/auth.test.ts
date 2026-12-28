import request from "supertest";
import { afterEach, describe, expect, it, vi } from "vitest";
import { app } from "../../src/app";
import { UnauthorizedError } from "../../src/middlewares/error.middleware";
import * as jwtUtils from "../../src/utils/jwt.utils";

describe("Auth module", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("registers, logs in, refreshes, logs out, and fetches /me", async () => {
    const reg = await request(app).post("/api/v1/auth/register").send({
      full_name: "Kiran Shivu",
      email: "kiran.test@auraluxe.com",
      password: "Password123",
    });
    expect(reg.status).toBe(201);
    expect(reg.body.message).toBe("Registration successful.");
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
    expect(loginRes.body.message).toBe("Login successful.");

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
    expect(refRes.body.message).toBe("Token refreshed successfully.");
    const rotatedRefresh = refRes.body.refresh_token;
    expect(rotatedRefresh).toBeTruthy();

    const badRef = await request(app)
      .post("/api/v1/auth/refresh")
      .send({ refresh_token: accessToken });
    expect(badRef.status).toBe(401);

    const logoutRes = await request(app)
      .post("/api/v1/auth/logout")
      .set("Authorization", `Bearer ${refRes.body.access_token}`)
      .send({ refresh_token: rotatedRefresh });
    expect(logoutRes.status).toBe(200);
    expect(logoutRes.body.message).toBe("Signed out.");

    const afterLogout = await request(app)
      .post("/api/v1/auth/refresh")
      .send({ refresh_token: rotatedRefresh });
    expect(afterLogout.status).toBe(401);
  });

  it("supports forgot/reset password, OTP verification, and login lockout", async () => {
    await request(app).post("/api/v1/auth/register").send({
      full_name: "Reset User",
      email: "reset.user@auraluxe.com",
      password: "OldPassword123",
    });

    const forgotRes = await request(app).post("/api/v1/auth/forgot").send({
      email: "reset.user@auraluxe.com",
    });
    expect(forgotRes.status).toBe(200);
    const resetToken = forgotRes.body.dev_reset_token;
    expect(resetToken).toBeTruthy();

    const valRes = await request(app).post("/api/v1/auth/reset/validate").send({ token: resetToken });
    expect(valRes.status).toBe(200);
    expect(valRes.body.valid).toBe(true);

    const samePw = await request(app).post("/api/v1/auth/reset").send({
      token: resetToken,
      new_password: "OldPassword123",
      confirm_password: "OldPassword123",
    });
    expect(samePw.status).toBe(422);

    const resetOk = await request(app).post("/api/v1/auth/reset").send({
      token: resetToken,
      new_password: "NewPassword123",
      confirm_password: "NewPassword123",
    });
    expect(resetOk.status).toBe(200);
    expect(resetOk.body.message).toBe("Password updated. Please sign in with your new password.");

    const newLogin = await request(app).post("/api/v1/auth/login").send({
      email: "reset.user@auraluxe.com",
      password: "NewPassword123",
    });
    expect(newLogin.status).toBe(200);
    expect(newLogin.body.message).toBe("Login successful.");

    const otpSend = await request(app).post("/api/v1/auth/otp/send").send({
      email: "reset.user@auraluxe.com",
      purpose: "login",
    });
    expect(otpSend.status).toBe(200);
    const otpCode = otpSend.body.dev_otp;
    expect(otpCode).toMatch(/^\d{6}$/);

    const otpBad = await request(app).post("/api/v1/auth/otp/verify").send({
      email: "reset.user@auraluxe.com",
      purpose: "login",
      code: "000000",
    });
    expect(otpBad.status).toBe(401);

    const otpOk = await request(app).post("/api/v1/auth/otp/verify").send({
      email: "reset.user@auraluxe.com",
      purpose: "login",
      code: otpCode,
    });
    expect(otpOk.status).toBe(200);
    expect(otpOk.body.message).toBe("OTP verified successfully.");
    expect(otpOk.body.verified).toBe(true);
    expect(otpOk.body.tokens.message).toBe("Login successful.");
    expect(otpOk.body.tokens.access_token).toBeTruthy();

    for (let i = 0; i < 4; i++) {
      const attempt = await request(app).post("/api/v1/auth/login").send({
        email: "reset.user@auraluxe.com",
        password: "wrong-password",
      });
      expect(attempt.status).toBe(401);
    }
    const locked = await request(app).post("/api/v1/auth/login").send({
      email: "reset.user@auraluxe.com",
      password: "wrong-password",
    });
    expect(locked.status).toBe(423);
  });

  it("supports seeded admin login, verified SSO id_token, and validation", async () => {
    const seeded = await request(app).post("/api/v1/auth/login").send({
      email: "client@auraluxe.com",
      password: "StrongPassword123",
    });
    expect(seeded.status).toBe(200);

    vi.spyOn(jwtUtils, "verifySsoIdToken").mockResolvedValueOnce({
      email: "sso.patron@auraluxe.com",
    });
    const ssoOk = await request(app).post("/api/v1/auth/sso").send({
      provider: "google",
      id_token: "mock-valid-google-id-token",
    });
    expect(ssoOk.status).toBe(200);
    expect(ssoOk.body.message).toBe("SSO login successful.");
    expect(ssoOk.body.access_token).toBeTruthy();

    vi.spyOn(jwtUtils, "verifySsoIdToken").mockRejectedValueOnce(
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
