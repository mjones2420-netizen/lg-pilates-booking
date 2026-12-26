/**
 * SD-09 — Header links go to the real website
 *
 * The logo, desktop menu and phone menu must point at lg-pilates.co.uk, not the
 * website's old temporary Netlify address (#113). Reads the links only; it
 * never opens the website.
 *
 * No DB state created — pure read-only UI test.
 */

const { test, expect } = require('@playwright/test');
const { APP_PATH }     = require('./helpers/app-url');

const SITE = 'https://lg-pilates.co.uk';
const MENU = [
  ['Home',      SITE + '/'],
  ['Schedule',  SITE + '/schedule'],
  ['Locations', SITE + '/locations'],
  ['Contact',   SITE + '/#contact'],
];

test.describe('SD-09 — Header links go to the real website', () => {
  test.skip(!process.env.TEST_APP_URL, 'TEST_APP_URL not set');

  test.beforeEach(async ({ page }) => {
    await page.goto(APP_PATH);
    // Second line of defence — fail loud if the env switch didn't fire.
    await expect(page.locator('#test-mode-banner.on')).toBeVisible();
  });

  test('logo, desktop menu and phone menu all use lg-pilates.co.uk', async ({ page }) => {
    await expect(page.locator('nav a.logo-public')).toHaveAttribute('href', SITE + '/');

    for (const menu of ['.nav-links-public', '#pub-mobile-nav']) {
      const links = await page.locator(menu + ' a').evaluateAll(
        els => els.map(a => [a.textContent.trim(), a.getAttribute('href')]));
      expect(links, menu).toEqual(MENU);
    }

    await expect(page.locator('a[href*="new-lg-website"]')).toHaveCount(0);
  });
});
