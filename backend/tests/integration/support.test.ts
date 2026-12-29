import request from "supertest";
import { describe, expect, it } from "vitest";
import { app } from "../../src/app";

describe("Support Ledger module (/api/v1/support)", () => {
  it("rejects unauthenticated requests with 401", async () => {
    const res = await request(app).get("/api/v1/support/tickets");
    expect(res.status).toBe(401);
  });

  it("creates, lists, filters, escalates, replies, enforces ownership, and records audit logs", async () => {
    const ts = Date.now();
    const userARes = await request(app).post("/api/v1/auth/register").send({
      full_name: "Support User A",
      email: `sup.a.${ts}@auraluxe.com`,
      password: "Password@123",
    });
    expect(userARes.status).toBe(201);
    const tokenA = userARes.body.access_token as string;

    const userBRes = await request(app).post("/api/v1/auth/register").send({
      full_name: "Support User B",
      email: `sup.b.${ts}@auraluxe.com`,
      password: "Password@123",
    });
    expect(userBRes.status).toBe(201);
    const tokenB = userBRes.body.access_token as string;

    // Create ticket
    const createRes = await request(app)
      .post("/api/v1/support/tickets")
      .set("Authorization", `Bearer ${tokenA}`)
      .send({
        subject: "Wire verification delay",
        category: "Wire & High-Value Transfers",
        priority: "Medium",
      });
    expect(createRes.status).toBe(201);
    const ticketId = createRes.body.id as string;
    expect(ticketId.startsWith("#TKN-")).toBe(true);
    const encodedId = encodeURIComponent(ticketId);

    // List & filter
    const listRes = await request(app)
      .get("/api/v1/support/tickets?status=Open&priority=Medium")
      .set("Authorization", `Bearer ${tokenA}`);
    expect(listRes.status).toBe(200);
    expect(listRes.body.some((t: { id: string }) => t.id === ticketId)).toBe(true);

    // Cross-user guard (403)
    const forbiddenRes = await request(app)
      .get(`/api/v1/support/tickets/${encodedId}/messages`)
      .set("Authorization", `Bearer ${tokenB}`);
    expect(forbiddenRes.status).toBe(403);

    // Escalate (204)
    const escRes = await request(app)
      .patch(`/api/v1/support/tickets/${encodedId}/escalate`)
      .set("Authorization", `Bearer ${tokenA}`);
    expect(escRes.status).toBe(204);

    // Send & list messages
    const msgRes = await request(app)
      .post(`/api/v1/support/tickets/${encodedId}/messages`)
      .set("Authorization", `Bearer ${tokenA}`)
      .send({ text: "Please prioritize escrow clearance.", file_name: "receipt.pdf" });
    expect(msgRes.status).toBe(201);
    expect(msgRes.body.file).toBe("receipt.pdf");

    const msgsRes = await request(app)
      .get(`/api/v1/support/tickets/${encodedId}/messages`)
      .set("Authorization", `Bearer ${tokenA}`);
    expect(msgsRes.status).toBe(200);
    expect(msgsRes.body.length).toBe(1);
    expect(msgsRes.body[0].text).toBe("Please prioritize escrow clearance.");

    // Audit log
    const auditRes = await request(app)
      .get("/api/v1/support/audit-log")
      .set("Authorization", `Bearer ${tokenA}`);
    expect(auditRes.status).toBe(200);
    expect(auditRes.body.length).toBeGreaterThanOrEqual(3);
  });
});
