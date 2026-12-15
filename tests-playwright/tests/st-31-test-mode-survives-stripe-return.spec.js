// ST-31 — Test-mode card payments come back to the page in test mode (#131)
//
// What this proves:
//   When a card payment starts on the TEST site (?env=test), the return links
//   handed to stripe-checkout (success_url and cancel_url) keep env=test.
//   Without it, the page Stripe sends the customer back to runs against the
//   LIVE database, can't find the booking and wrongly shows "couldn't secure
//   your place". Following each return link must land on the page in test
//   mode, with the address cleaned back to ?env=test.
//
// Approach:
//   payment_mode is set to 'stripe' via pg before loading. The stripe-checkout
//   call is intercepted with page.route(): its request body is captured and an
//   empty reply is returned, so no Stripe session or pending_bookings row is
//   ever created (the page shows "Payment could not be started", which is
//   fine here). The captured return links are then checked, and each one is
//   loaded to confirm the test-mode banner is on. For the success link, the
//   booking lookup itself must go to the TEST project - the actual #131 bug.
//
// Cleanup:
//   afterEach restores payment_mode. The pay button also runs the real
//   upsert_customer, which sets returning-one's phone to the booking-flow
//   default until the next reseed (same as ST-17).

const { test, expect } = require('@playwright/test');
const { APP_PATH } = require('./helpers/app-url');
const { openBookingModal, fillStep1, DEFAULT_NEW_CLIENT } = require('./helpers/booking-flow');
const { setPaymentMode, resetPaymentMode } = require('./helpers/admin-db');

const TEST_PROJECT_HOST = 'ngzfhamjuviwfwuncrjo.supabase.co';
const TEST_EMAIL = 'returning-one@test.example';

test.describe('ST-31 — Test-mode payments return in test mode (#131)', () => {
  test.skip(!process.env.TEST_APP_URL, 'TEST_APP_URL not set');

  test.beforeEach(async () => {
    await setPaymentMode('stripe');
  });

  test.afterEach(async () => {
    await resetPaymentMode();
  });

  async function captureCheckoutBody(page) {
    let body = null;
    await page.route('**/functions/v1/stripe-checkout', async (route) => {
      body = route.request().postDataJSON();
      await route.fulfill({ status: 200, contentType: 'application/json', body: '{}' });
    });

    await page.goto(APP_PATH);
    await expect(page.locator('#test-mode-banner')).toHaveClass(/on/);

    await openBookingModal(page, 'Friday');
    await fillStep1(page, { ...DEFAULT_NEW_CLIENT, email: TEST_EMAIL });
    await expect(page.locator('#stripe-pay-btn')).toBeVisible();
    await page.locator('#tcs-agree').check();
    await page.locator('#stripe-pay-btn').click();

    await expect.poll(() => body, { timeout: 10000 }).not.toBeNull();
    return body;
  }

  test('success and cancel return links keep env=test', async ({ page }) => {
    const body = await captureCheckoutBody(page);
    const origin = new URL(page.url()).origin;
    const pathname = new URL(page.url()).pathname;

    expect(body.is_test).toBe(true);
    expect(body.success_url).toBe(
      origin + pathname + '?env=test&payment=success&session_id={CHECKOUT_SESSION_ID}'
    );
    expect(body.cancel_url).toBe(origin + pathname + '?env=test&payment=cancelled');
  });

  test('following each return link lands in test mode', async ({ page }) => {
    const body = await captureCheckoutBody(page);
    await page.unroute('**/functions/v1/stripe-checkout');

    // Cancel return: test banner on, cancel notice shown, address cleaned.
    await page.goto(body.cancel_url);
    await expect(page.locator('#test-mode-banner')).toHaveClass(/on/);
    await expect(page.locator('#notice-overlay.on #notice-msg'))
      .toHaveText('Payment was not completed — you can try again.');
    await expect(page).toHaveURL(/\/\?env=test$/);

    // Success return (dummy session id): the booking is looked up on TEST.
    const lookup = page.waitForRequest(/\/rpc\/booking_confirmed_for_session/);
    await page.goto(body.success_url.replace('{CHECKOUT_SESSION_ID}', 'cs_test_st31_dummy'));
    await expect(page.locator('#test-mode-banner')).toHaveClass(/on/);
    expect(new URL((await lookup).url()).host).toBe(TEST_PROJECT_HOST);
    await expect(page).toHaveURL(/\/\?env=test$/);
  });
});
