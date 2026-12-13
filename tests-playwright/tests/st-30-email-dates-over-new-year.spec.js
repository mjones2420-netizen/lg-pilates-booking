// ST-30 — Email session dates work out the right year over New Year (#130)
//
// What this proves:
//   blocks.dates[] are year-less ("8 Jan"). The emails grey out sessions that
//   have already happened. Before #130 every date was put in the current year,
//   so a block running 11 Dec → 15 Jan, emailed in December, showed its
//   January sessions greyed out as if they were past.
//
// Approach:
//   The year logic lives in supabase/functions/send-email/block-dates.mjs, a
//   plain-JS module the deployed send-email imports. This spec imports the same
//   file and runs it against fixed "today" values, so the New Year cases are
//   checked whatever the run date. (ST-21 covers the deployed email itself.)
//   No browser, no database.

const { test, expect } = require('@playwright/test');
const path = require('path');
const { pathToFileURL } = require('url');

const MODULE = pathToFileURL(
  path.join(__dirname, '..', '..', 'supabase', 'functions', 'send-email', 'block-dates.mjs'),
).href;

const BLOCK = ['11 Dec', '18 Dec', '25 Dec', '1 Jan', '8 Jan', '15 Jan'];

async function resolve(dates, today) {
  const { resolveBlockDates } = await import(MODULE);
  return resolveBlockDates(dates, today);
}

test.describe('ST-30 — Email session dates over New Year', () => {
  test('emailed in December: January sessions are next year and not past', async () => {
    const out = await resolve(BLOCK, new Date(2026, 11, 13)); // 13 Dec 2026
    expect(out.map(o => o.date.getFullYear())).toEqual([2026, 2026, 2026, 2027, 2027, 2027]);
    expect(out.map(o => o.past)).toEqual([true, false, false, false, false, false]);
  });

  test('emailed in January: December sessions are last year and past', async () => {
    const out = await resolve(BLOCK, new Date(2027, 0, 5)); // 5 Jan 2027
    expect(out.map(o => o.date.getFullYear())).toEqual([2026, 2026, 2026, 2027, 2027, 2027]);
    expect(out.map(o => o.past)).toEqual([true, true, true, true, false, false]);
  });
});
