// tests/helpers/non-admin-user.js
//
// Creates a real, signed-in auth user who is NOT in admin_users (SEC-11,
// SEC-17). The row is inserted directly rather than via auth.signUp because
// the project's Auth config refuses throwaway email domains — see the SEC-11
// file header. admin-db.js refuses to run against production.
//
// Callers must deleteAuthUser(userId) in afterEach.

const { createClient } = require('@supabase/supabase-js');
const { getPool } = require('./admin-db');

async function createNonAdminUser(prefix) {
  const stamp = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const email = `${prefix}-${stamp}@test.example`;
  const password = `Pw!${stamp}`;

  // GoTrue scans the token columns as non-nullable strings, so they must be ''
  // rather than NULL or sign-in fails with "Database error querying schema".
  // One statement, so a failure can't leave a user without its identity row
  // (GoTrue needs that too, for the "email" provider).
  const { rows } = await getPool().query(
    `WITH u AS (
       INSERT INTO auth.users (
         instance_id, id, aud, role, email, encrypted_password,
         email_confirmed_at, created_at, updated_at,
         raw_app_meta_data, raw_user_meta_data,
         confirmation_token, recovery_token,
         email_change_token_new, email_change_token_current,
         email_change, phone_change, reauthentication_token
       ) VALUES (
         '00000000-0000-0000-0000-000000000000', gen_random_uuid(), 'authenticated', 'authenticated',
         $1::text, crypt($2, gen_salt('bf')), now(), now(), now(),
         '{"provider":"email","providers":["email"]}'::jsonb, '{}'::jsonb,
         '', '', '', '', '', '', ''
       ) RETURNING id
     ), i AS (
       INSERT INTO auth.identities (id, provider_id, user_id, identity_data, provider, created_at, updated_at)
       SELECT gen_random_uuid(), u.id::text, u.id,
              jsonb_build_object('sub', u.id, 'email', $1::text, 'email_verified', false, 'phone_verified', false),
              'email', now(), now()
       FROM u
     )
     SELECT id FROM u`,
    [email, password]
  );
  const userId = rows[0].id;

  const client = createClient(process.env.TEST_SUPABASE_URL, process.env.TEST_SUPABASE_ANON_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data, error } = await client.auth.signInWithPassword({ email, password });
  if (error || !data.session) {
    await deleteAuthUser(userId);
    throw new Error('[non-admin-user] sign-in failed: ' + (error ? error.message : 'no session'));
  }
  return { userId, client, token: data.session.access_token };
}

async function deleteAuthUser(userId) {
  await getPool().query('DELETE FROM admin_users WHERE user_id = $1', [userId]);
  await getPool().query('DELETE FROM auth.users WHERE id = $1', [userId]);
}

module.exports = { createNonAdminUser, deleteAuthUser };
