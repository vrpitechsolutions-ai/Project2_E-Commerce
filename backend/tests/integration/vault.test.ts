// Runs against your running server (npm run dev).
// Set TEST_TOKEN (first user) and TEST_TOKEN_2 (second user) before npm test.
/// <reference types="node" />
import { describe, expect, it } from "vitest";

const BASE = "http://127.0.0.1:8000/api/v1/vault";
const { TEST_TOKEN: one, TEST_TOKEN_2: two } = process.env;

const call = (method: string, path: string, token?: string, body?: object) =>
  fetch(BASE + path, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });

describe.skipIf(!one || !two)("E-Locker & Vault API", () => {
  let consignmentId = 0;
  let addressId = 0;
  let pickupId = 0;
  let documentId = 0;
  let shareKeyId = 0;
  let ephemeralKey = "";

  it("TC-01 unauthenticated request returns 401", async () => {
    const res = await call("GET", "/summary");
    expect(res.status).toBe(401);
  });

  it("TC-02 create consignment returns 201 with 4-step tracking events", async () => {
    const res = await call("POST", "/consignments", one, {
      item_name: "Patek Philippe Grandmaster Chime 6300G",
      category: "horology",
      declared_value_paise: "250000000",
      escort: "Brinks Global Armored",
      depository: "Geneva FreePort Secure Chamber 12",
      custody_id: "#VAULT-MUM-902",
    });
    expect(res.status).toBe(201);
    const json = (await res.json()) as { success: boolean; data: { id: number; events: unknown[] } };
    expect(json.success).toBe(true);
    expect(json.data.events.length).toBe(4);
    consignmentId = json.data.id;
  });

  it("TC-03 update tracking step returns 200", async () => {
    const res = await call("PATCH", `/consignments/${consignmentId}/events/2`, one, {
      status: "done",
      location: "Geneva FreePort Secure Chamber 12",
      latitude: 46.1912,
      longitude: 6.1327,
    });
    expect(res.status).toBe(200);
  });

  it("TC-04 another user cannot read consignment (404)", async () => {
    const res = await call("GET", `/consignments/${consignmentId}`, two);
    expect(res.status).toBe(404);
  });

  it("TC-05 create address and armored pickup", async () => {
    const addrRes = await call("POST", "/addresses", one, {
      label: "Worli Residence",
      line1: "Tower A, Sea Face",
      city: "Mumbai",
      state: "Maharashtra",
      postal_code: "400018",
      country: "India",
      is_default: true,
    });
    expect(addrRes.status).toBe(201);
    addressId = ((await addrRes.json()) as { data: { id: number } }).data.id;

    const pickupRes = await call("POST", "/pickups", one, {
      address_id: addressId,
      window_start: "2027-01-10T09:00:00Z",
      window_end: "2027-01-10T12:00:00Z",
      security_level: "armored_dual_biometric",
      callsign: "ARMOR-7",
    });
    expect(pickupRes.status).toBe(201);
    pickupId = ((await pickupRes.json()) as { data: { id: number } }).data.id;
  });

  it("TC-06 cancel pickup returns 200 and second cancel returns 409", async () => {
    const first = await call("PATCH", `/pickups/${pickupId}/cancel`, one);
    expect(first.status).toBe(200);
    const second = await call("PATCH", `/pickups/${pickupId}/cancel`, one);
    expect(second.status).toBe(409);
  });

  it("TC-07 create vault document and reject path traversal (422)", async () => {
    const bad = await call("POST", "/documents", one, {
      name: "bad.pdf",
      storage_path: "../secret.pdf",
    });
    expect(bad.status).toBe(422);

    const res = await call("POST", "/documents", one, {
      name: "Geneva_FreePort_Custodial_Deed_2025.pdf",
      doc_type: "deed",
      size_bytes: "245760",
      storage_path: "vault/user/deed-2025.pdf",
      is_encrypted: true,
      verified: true,
    });
    expect(res.status).toBe(201);
    documentId = ((await res.json()) as { data: { id: number } }).data.id;
  });

  it("TC-08 generate ephemeral share key, verify once (200), replay fails (410)", async () => {
    const keyRes = await call("POST", `/documents/${documentId}/share-keys`, one, {
      expires_in_minutes: 30,
    });
    expect(keyRes.status).toBe(201);
    const keyJson = (await keyRes.json()) as { data: { id: number; ephemeral_key: string } };
    shareKeyId = keyJson.data.id;
    ephemeralKey = keyJson.data.ephemeral_key;

    const verify1 = await call("POST", "/documents/share/verify", undefined, {
      ephemeral_key: ephemeralKey,
    });
    expect(verify1.status).toBe(200);

    const verify2 = await call("POST", "/documents/share/verify", undefined, {
      ephemeral_key: ephemeralKey,
    });
    expect(verify2.status).toBe(410);

    const revoke = await call("DELETE", `/documents/${documentId}/share-keys/${shareKeyId}`, one);
    expect(revoke.status).toBe(204);
  });

  it("TC-09 summary returns aggregated counts", async () => {
    const res = await call("GET", "/summary", one);
    expect(res.status).toBe(200);
    const json = (await res.json()) as { success: boolean; data: { consignments: { total: number } } };
    expect(json.success).toBe(true);
    expect(json.data.consignments.total).toBeGreaterThanOrEqual(1);
  });

  it("TC-10 cleanup created test consignment and document", async () => {
    expect((await call("DELETE", `/consignments/${consignmentId}`, one)).status).toBe(204);
    expect((await call("DELETE", `/documents/${documentId}`, one)).status).toBe(204);
  });
});
