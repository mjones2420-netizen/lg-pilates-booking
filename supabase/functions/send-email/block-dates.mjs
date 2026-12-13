// block-dates.mjs — work out real calendar dates for a block's session strings.
//
// blocks.dates[] are year-less display strings ("11 Dec", "8 Jan"). The email
// used to put every one in the current year, so a block running over New Year
// showed its January sessions greyed out as past (#130).
//
// Rule: the first session takes whichever year (last, this or next) puts it
// closest to today; each later session moves to the following year whenever
// it would otherwise fall before the session above it.
//
// Plain JS (not TS) so the Playwright suite can import it directly and test
// it against any "today" (st-30).

const MONTHS = {
  Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5,
  Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11,
};

/**
 * @param {string[]} blockDates  e.g. ["11 Dec", "18 Dec", "8 Jan"]
 * @param {Date} today           local midnight is used for comparison
 * @returns {{ label: string, date: Date, past: boolean }[]}
 */
export function resolveBlockDates(blockDates, today) {
  const midnight = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  let prev = null;
  return (blockDates || []).map((d) => {
    const parts = String(d).split(' '); // e.g. ["5","May"]
    const month = MONTHS[parts[1]] ?? 0;
    const day = parseInt(parts[0]) || 1;
    let date;
    if (prev === null) {
      const year = midnight.getFullYear();
      const options = [year - 1, year, year + 1].map((y) => new Date(y, month, day));
      date = options.reduce((best, c) =>
        Math.abs(c.getTime() - midnight.getTime()) < Math.abs(best.getTime() - midnight.getTime()) ? c : best);
    } else {
      date = new Date(prev.getFullYear(), month, day);
      if (date < prev) date = new Date(prev.getFullYear() + 1, month, day);
    }
    prev = date;
    return { label: String(d), date, past: date < midnight };
  });
}
