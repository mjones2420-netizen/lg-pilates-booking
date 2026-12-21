// Training Hub "Messages you'll see" (#123) — TEST env only, read-only.
// Shows each pop-up by calling showNotice() directly; nothing is saved or sent.
// Every message is checked against index.html first, so a reworded message
// stops the script instead of leaving an out-of-date picture on the page.
const path = require('path'), fs = require('fs');
const REPO = path.join(__dirname, '../..');
require(path.join(REPO, 'tests-playwright/node_modules/dotenv')).config({ path: path.join(REPO, 'tests-playwright/.env.test') });
const { chromium } = require(path.join(REPO, 'tests-playwright/node_modules/playwright'));
const OUT = path.join(__dirname, 'shots');
const URL = 'http://localhost:8000/?env=test&noemail=1'; // needs the local server on :8000
const SRC = fs.readFileSync(path.join(REPO, 'index.html'), 'utf8').replace(/\\u2014/g, '—').replace(/\\u2026/g, '…');

// [name, message, 'success' for the green tick]. {n} marks a number the system fills in.
const CLIENT = [
  ['wl-duplicate', "You're already on the waiting list for this block."],
  ['wl-space', 'Good news — a space has just opened up. Close this and book it.', 'success'],
  ['wl-booked', "You've already got a place on this block."],
  ['wl-listfull', 'The waiting list for this block is full. Please email Louise directly.'],
  ['wl-gone', 'That block is no longer available.'],
  ['wl-missing', 'Please fill in your name, email and phone number.'],
  ['wl-invalid', 'Please check your email address and phone number.'],
  ['wl-ratelimit', 'Too many attempts. Please try again later, or email Louise directly.'],
  ['wl-noemail', "We saved your request but couldn't send the email just now. Please press “Resend the email”."],
  ['wl-resendfail', "We couldn't send the email just now. Please try again in a minute."],
  ['wl-resendlimit', "We've already sent that email several times. Please check your junk folder, or email Louise directly."],
  ['cf-already', "You're already on the waiting list — you're number {2} in the queue.", 'success'],
  ['cf-confirmed', "You've already confirmed this waiting list place.", 'success'],
  ['cf-space', "Good news — a space has opened up, so you don't need the waiting list. Press OK to book it.", 'success'],
  ['cf-expired', 'That link has expired. Please join the waiting list again — it only takes a minute.'],
  ['cf-invalid', 'That link is no longer valid. Please join the waiting list again, or contact Louise.'],
  ['cf-gone', 'That class is no longer taking bookings. Please contact Louise.'],
  ['cf-listfull', 'Sorry — the waiting list filled up before you confirmed. Please email Louise directly.'],
  ['cf-incomplete', 'That link is not complete. Please use the full link from your email, or contact Louise.'],
  ['cf-nocheck', "We couldn't check that link just now. Please refresh to try again."],
  ['of-invalid', 'That booking link is no longer valid. Please contact Louise.'],
  ['of-gone', 'That reserved space is no longer available.'],
  ['of-mismatch', 'That reserved space belongs to a different email address.'],
  ['of-incomplete', 'That booking link is not complete. Please use the full link from your email, or contact Louise.'],
  ['of-nocheck', "We couldn't check that booking link just now. Please refresh to try again."],
  ['bk-full', 'Sorry — this class just became full. Please try another block.'],
  ['bk-already', 'You already have a booking on this block.'],
  ['bk-wrong', 'Something went wrong. Please try again.'],
  ['bk-paystart', 'Payment could not be started. Please try again.'],
  ['bk-paynot', 'Payment was not completed — you can try again.'],
];
const LOUISE = [
  ['ad-refund', 'Stripe refund failed. Not marked refunded. See console.'],
  ['ad-updating', 'Error updating. See console.'],
  ['ad-offeremail', 'Space offered, but the email did not send — use Copy link to send it yourself.'],
  ['ad-copy', 'Could not copy automatically — the link is in the browser console.'],
  ['ad-nospace', 'There is no free seat on that block right now. Release a hold first.'],
  ['ad-partial', 'Sent to {9} of {11} clients'],
  ['ad-error', 'Error saving class.'],
  ['ad-notifyemail', "Please check the notification email address. It doesn't look right."],
];

// Literal pieces around {n} must all appear in index.html.
for (const [name, msg] of [...CLIENT, ...LOUISE])
  for (const part of msg.split(/\{\d+\}/).filter(p => p.trim().length > 3 && p !== ' clients'))
    if (!SRC.includes(part)) throw new Error(`${name}: not found in index.html: "${part}"`);

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 520, height: 800 }, deviceScaleFactor: 2 });
  const save = (name, sel) => page.locator(sel).screenshot({ path: path.join(OUT, `msg-${name}.jpg`), type: 'jpeg', quality: 80 });
  // Plain white behind the pop-up and no keyboard-focus ring, for clean edges.
  const tidy = () => page.addStyleTag({ content: '.overlay{background:#fff!important;backdrop-filter:none!important} .modal{box-shadow:none!important;animation:none!important;transition:none!important} .confirm-btn{outline:none!important;box-shadow:none!important}' });
  const notices = async list => {
    for (const [name, msg, kind] of list) {
      await page.evaluate(([m, k]) => showNotice(m, k), [msg.replace(/[{}]/g, ''), kind]);
      await page.waitForTimeout(350);
      await save(name, '#notice-box');
      await page.evaluate(() => closeNotice());
    }
  };

  await page.goto(URL);
  await page.waitForSelector('#test-mode-banner.on');
  await page.waitForTimeout(1500);
  await tidy();
  await notices(CLIENT);
  await page.evaluate(() => showStripeFailed());
  await page.waitForTimeout(350);
  await save('bk-payfail', '#stripe-failed-overlay .modal');
  await page.evaluate(() => { document.getElementById('stripe-failed-overlay').style.display = 'none'; });

  // Louise's pop-ups use the Dashboard colours, so sign in first.
  await page.setViewportSize({ width: 1100, height: 800 });
  await page.locator('#pub-dashboard-link').click();
  await page.waitForSelector('#pg-dash-login.on, #pg-dashboard.on');
  if (await page.locator('#pg-dash-login.on').isVisible()) {
    await page.fill('#dash-email', process.env.TEST_ADMIN_EMAIL);
    await page.fill('#dash-password', process.env.TEST_ADMIN_PASSWORD);
    await page.click('#dash-login-btn');
  }
  await page.waitForSelector('#dbpage-bookings.on');
  await page.waitForTimeout(1000);
  await notices(LOUISE);
  await browser.close();
  console.log('saved', CLIENT.length + LOUISE.length + 1, 'messages');
})().catch(e => { console.error(e); process.exit(1); });
