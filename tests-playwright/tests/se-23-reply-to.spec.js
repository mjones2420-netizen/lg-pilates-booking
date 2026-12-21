// SE-23 — Replies to our emails go to a real inbox (#132)
//
// What this proves:
//   1. A valid notification email is used; a missing or malformed one gives
//      null, so a typo can never make Resend reject a booking email.
//   2. The deployed send-email sets the reply-to to the Settings notification
//      email (settings.admin_email).
//   3. No email template still tells customers to write to bookings@, which
//      nobody reads.
//
// Real delivery of a reply is checked by hand: test mode never calls Resend.
// No database rows are created.

const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const { getAdminJwt } = require('./helpers/admin-jwt');
const { getPool } = require('./helpers/admin-db');

const ROOT = path.join(__dirname, '..', '..');
const MODULE = pathToFileURL(
  path.join(ROOT, 'supabase', 'functions', 'send-email', 'reply-to.mjs'),
).href;

test.describe('SE-23 — Email replies go to a real inbox', () => {
  test('valid address used, missing or malformed ignored', async () => {
    const { resolveReplyTo } = await import(MODULE);
    expect(resolveReplyTo('  someone@test.example ')).toBe('someone@test.example');
    expect(resolveReplyTo('first.last+x@mail.test.example')).toBe('first.last+x@mail.test.example');
    for (const bad of [undefined, null, '', '   ', 'someone', 'someone@test', 'a@b.example, c@d.example', 'Name <a@b.example>',
      'a@b..example', 'a@.b.example', 'a..b@c.example', '.a@b.example', 'a.@b.example', 'mailto:a@b.example', 'a@b.example\u200b']) {
      expect(resolveReplyTo(bad), String(bad)).toBeNull();
    }
  });

  test('deployed send-email replies to the Settings notification email', async () => {
    const { rows } = await getPool().query(`SELECT value FROM settings WHERE key = 'admin_email'`);
    expect(rows[0]?.value, 'baseline admin_email must exist').toBeTruthy();
    const jwt = await getAdminJwt();
    const res = await fetch(process.env.TEST_SUPABASE_URL + '/functions/v1/send-email', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + jwt },
      body: JSON.stringify({ to: 'se23@test.example', subject: 'SE-23', html: '<p>SE-23</p>', isTest: true }),
    });
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.id).toBe('test-mode-no-send');
    expect(body.reply_to).toBe(rows[0].value);
  });

  test('no email template points customers at bookings@', () => {
    for (const file of ['index.html', 'supabase/functions/send-email/index.ts', 'supabase/functions/stripe-webhook/index.ts']) {
      expect(fs.readFileSync(path.join(ROOT, file), 'utf8'), file).not.toContain('mailto:bookings@');
    }
  });
});
