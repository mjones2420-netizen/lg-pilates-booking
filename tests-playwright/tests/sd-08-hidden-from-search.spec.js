/**
 * SD-08 — Booking page asks search engines not to list it
 *
 * The booking system stays hidden until the last launch step. Remove this spec
 * in launch session 12, when the noindex tag comes off index.html.
 *
 * No DB state created — pure read-only UI test.
 */

const { test, expect } = require('@playwright/test');
const { APP_PATH }     = require('./helpers/app-url');

test.describe('SD-08 — Booking page is hidden from search engines', () => {
  test.skip(!process.env.TEST_APP_URL, 'TEST_APP_URL not set');

  test.beforeEach(async ({ page }) => {
    await page.goto(APP_PATH);
    // Second line of defence — fail loud if the env switch didn't fire.
    await expect(page.locator('#test-mode-banner.on')).toBeVisible();
  });

  test('page head carries a robots noindex tag', async ({ page }) => {
    const robots = page.locator('head > meta[name="robots"]');
    await expect(robots).toHaveCount(1);
    await expect(robots).toHaveAttribute('content', /\bnoindex\b/);
  });
});
