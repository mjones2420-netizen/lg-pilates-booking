// SEC-17 — stripe-refund and send-email use the database's admin list (#138)
//
// Both functions used to check their own ADMIN_EMAILS secret, separate from
// the admin_users table the RLS policies use. This spec takes a brand new
// login (never in that secret) and proves admin_users alone decides:
//   a) not in admin_users -> both functions refuse with 403
//   b) added to admin_users, nothing else changed -> both let it through
//
// No money or email moves: the refund call names a cancellation that doesn't
// exist (404 = past the admin check), and send-email runs with isTest.
//
// Requires both functions to be deployed to the test project.

const { test, expect } = require('@playwright/test');
const { getPool } = require('./helpers/admin-db');
const { createNonAdminUser, deleteAuthUser } = require('./helpers/non-admin-user');

const url = process.env.TEST_SUPABASE_URL;
const anonKey = process.env.TEST_SUPABASE_ANON_KEY;
const MISSING_CANCELLATION = 999999999;

async function callFunction(name, token, body) {
  const res = await fetch(`${url}/functions/v1/${name}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', apikey: anonKey, Authorization: `Bearer ${token}` },
    body: JSON.stringify(body),
  });
  return { status: res.status, body: await res.json() };
}

const refund = (token) => callFunction('stripe-refund', token, { cancellation_id: MISSING_CANCELLATION });
const email = (token) => callFunction('send-email', token, {
  to: 'sec17@test.example', subject: 'SEC-17', html: '<p>SEC-17</p>', isTest: true,
});

test.describe('SEC-17 — Edge Functions take admin status from admin_users (#138)', () => {
  let user = null;

  test.beforeEach(async () => {
    user = await createNonAdminUser('sec17');
  });

  test.afterEach(async () => {
    if (user) await deleteAuthUser(user.userId);
    user = null;
  });

  test('SEC-17a — a logged-in non-admin is refused by both functions', async () => {
    expect(await refund(user.token)).toEqual({ status: 403, body: { error: 'Forbidden' } });
    expect(await email(user.token)).toEqual({ status: 403, body: { error: 'Forbidden' } });
  });

  test('SEC-17b — adding the login to admin_users is enough for both functions', async () => {
    await getPool().query('INSERT INTO admin_users (user_id) VALUES ($1)', [user.userId]);

    expect(await refund(user.token)).toEqual({ status: 404, body: { error: 'Cancellation not found' } });
    const sent = await email(user.token);
    expect(sent.status, JSON.stringify(sent.body)).toBe(200);
    expect(sent.body.id).toBe('test-mode-no-send');
  });
});
