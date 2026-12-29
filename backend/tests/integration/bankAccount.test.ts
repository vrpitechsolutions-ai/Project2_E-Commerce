// Runs against your running server (npm run dev).
// Set TEST_TOKEN (first user) and TEST_TOKEN_2 (second user) before npm test.
/// <reference types="node" />
import { describe, expect, it } from 'vitest';

const URL = 'http://127.0.0.1:8000/api/v1/bank-accounts';
const { TEST_TOKEN: one, TEST_TOKEN_2: two } = process.env;

const call = (method: string, path = '', token?: string, body?: object) =>
  fetch(URL + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
    body: body && JSON.stringify(body),
  });

const account = {
  account_holder_name: 'Test User', bank_name: 'HDFC Bank',
  account_number: String(Date.now()), ifsc_code: 'HDFC0001234',
  account_type: 'savings', is_primary: false,
};

describe.skipIf(!one || !two)('Bank accounts API', () => {
  let id = '';
  it('TC-01 no token gives 401', async () => {
    expect((await call('GET')).status).toBe(401);
  });
  it('TC-02 bad IFSC gives 422', async () => {
    expect((await call('POST', '', one, { ...account, ifsc_code: 'BAD123' })).status).toBe(422);
  });
  it('TC-03 valid data gives 201 and a masked number', async () => {
    const res = await call('POST', '', one, account);
    expect(res.status).toBe(201);
   const { data } = (await res.json()) as any;
    expect(data.account_number).toBe(`XXXXXXXX${account.account_number.slice(-4)}`);
    id = String(data.id);
  });
  it('TC-04 duplicate gives 409', async () => {
    expect((await call('POST', '', one, account)).status).toBe(409);
  });
  it('TC-05 list shows only masked numbers', async () => {
    const res = await call('GET', '', one);
    expect(res.status).toBe(200);
    expect(await res.text()).not.toContain(account.account_number);
  });
  it('TC-06 set primary gives 200', async () => {
    expect((await call('PATCH', `/${id}/primary`, one)).status).toBe(200);
  });
  it('TC-07 another user gets 404', async () => {
    expect((await call('PATCH', `/${id}/primary`, two)).status).toBe(404);
  });
  it('TC-08 delete gives 204', async () => {
    expect((await call('DELETE', `/${id}`, one)).status).toBe(204);
  });
});
