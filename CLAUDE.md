# LG PILATES BOOKING SYSTEM — CLAUDE CODE CONTEXT
Last updated: 26 Dec 2026 (session 129 — launch session 7 PART DONE: #99 and #113 on `main`, not released)

> This file = rules + current snapshot + gotchas. Read on demand:
> - `context.txt` — full schema, fixtures, front-end detail
> - `SESSION-LOG.md` — what each session did and why (sessions 53 onward)
> - `RELEASE-PLAN.md` — the release plan
> - [Project board](https://github.com/users/mjones2420-netizen/projects/1) — backlog priority order

---

## PROJECT OVERVIEW

Pilates class booking system for LG Pilates (Louise George). Baildon + Guiseley.
Single HTML file (`index.html`) on Netlify (new address) and GitHub Pages (old address, until launch session 7). Backend: Supabase (Postgres).
Mark is the non-developer owner. Claude Code is the technical collaborator.

- Live URL: https://book.lg-pilates.co.uk (Netlify, updates only on a release: see Deploying)
- Old URL: https://mjones2420-netizen.github.io/lg-pilates-booking/ (still updates on every push to `main`; turned off in launch session 7)
- GitHub:   https://github.com/mjones2420-netizen/lg-pilates-booking
- Repo:     /Users/markjones/dev/lg-pilates-booking

**Read index.html directly from the repo. Never use a cached version.**

---

## RELEASE — ONE PLAN, IT LIVES HERE

`RELEASE-PLAN.md` at this repo's root is the **single source of truth for the whole release** —
the new website AND the booking system. Tracked by issue #70 → phase issues #63–#69.

The website repo (`~/Claude Code/Pilates Website`) has no deploy ticket of its own. **Never open a
parallel deploy/release ticket in either repo** — update RELEASE-PLAN.md and the phase issue instead.
Ordinary website content or feature work still belongs on the website repo's own board.

When a release step's status changes, also update the published Launch Roadmap artifact (see memory).

---

## SUPABASE PROJECTS

| | Project ID | URL |
|---|---|---|
| **Production** | `mrlooyixnlxzcfmvnqme` | https://mrlooyixnlxzcfmvnqme.supabase.co |
| **Test** | `ngzfhamjuviwfwuncrjo` | https://ngzfhamjuviwfwuncrjo.supabase.co |

MCP servers: `supabase-test` (locked to test) and `supabase-prod` (locked to production).
Always use the correct scoped server — never run test queries against production.
Keys are the new `sb_publishable_...` format (legacy JWT anon keys disabled). Schema detail: context.txt section 4.

Test admin: `admin@lg-pilates-test.local` — password in `tests-playwright/.env.test`.

---

## SESSION START — RUN EVERY SESSION

**0. Verify supabase MCP tools loaded** — ToolSearch for "supabase". If none load, the token in
`~/.claude/settings.json` `"env"` is missing/expired — tell Mark immediately, don't silently skip B/C.

**A. Confirm index.html is present** — ~6,000 lines.

**B. Time drift check** — run against `supabase-test`:

```sql
SELECT
  id, class_id, status, start_date,
  (start_date - CURRENT_DATE) AS days_until_start,
  CASE
    WHEN status = 'active'   AND end_date < CURRENT_DATE + 1                  THEN 'about to complete'
    WHEN status = 'upcoming' AND (start_date - CURRENT_DATE) = 8              THEN 'about to leave priority window'
    WHEN status = 'upcoming' AND (start_date - CURRENT_DATE) = 15             THEN 'about to enter priority window'
    WHEN status = 'upcoming' AND (start_date - CURRENT_DATE) = 1              THEN 'about to become active'
    ELSE NULL
  END AS drift_warning
FROM blocks
WHERE status IN ('active','upcoming')
ORDER BY class_id, start_date;
```

Healthy: all `drift_warning` = NULL.

**C. State drift check** — run against `supabase-test`:

```sql
SELECT
  (SELECT COUNT(*) FROM customers
   WHERE email LIKE 'cb%-%@test.example'
      OR email LIKE 'pb%-%@test.example'
      OR email LIKE 'dp%-%@test.example')               AS stray_test_customers,
  (SELECT COUNT(*) FROM blocks
   WHERE status IN ('active','upcoming')
     AND booked >= cap AND cap > 2)                     AS unexpectedly_full_blocks;
```

Healthy: stray_test_customers low single digits, unexpectedly_full_blocks = 0.

Report B + C as a single line near the top of the opening response.
If drift detected, remind Mark to run: `cd tests-playwright && npm run seed`
(Skipping this once cost a session 36 phantom test failures from fixture date drift.)

**D. Check the backlog** — `gh issue list --limit 200`; the project board is the priority order.

---

## WORKFLOW — NON-NEGOTIABLE RULES

1. **Mockup first** for any UI change — visual approval before the change is kept. The mockup is the change running locally in the real browser against the test DB (static mockups hide dead-CSS bugs); declined = revert with git. Publish screenshots as an Artifact only when Mark asks. Details: `mockup-first-ui` skill.
2. **One action per response** — stop and ask before acting on anything non-trivial.
3. **No git push until `npm test` is green** — including any new specs.
4. **New/changed functionality gets new Playwright specs in the same session.**
5. **TEST-PLAN.md is generated — never hand-edit it.** After adding or removing any test, run `cd tests-playwright && npm run test-plan` in the same session. New spec prefix? Add a group to `generate-test-plan.js` (it hard-errors on ungrouped prefixes). Long-form history: TEST-PLAN-HISTORY.md.
6. **GitHub Issues** is the backlog. **The project board ("Booking System Backlog", project #1) is the priority order** — columns **High / Medium / Low Priority** (set in the session-100 review), then top to bottom within a column. **New issues go in Todo** for Mark to rank (suggest a column + a plain-English title). Every ranked ticket starts with a "Plain-English summary" block — keep that pattern for new tickets (format + commands: `backlog-ticket` skill). Finished work: close the issue AND set it Done on the board (both). BACKLOG.md is historical only.
7. **SQL: confirm and explain before running anything against Supabase.** Production writes always need Mark's explicit OK.
8. **Never update documentation until tests are green** (hard rule).
9. **Order for any product-code change: code review → security review (if payments/auth/DB/Edge Functions) → tests → commit/push.** Not gated on a trigger word. A PreToolUse hook blocks test runs until `touch .claude/.review-marker` — run the touch in a **separate** Bash call (same-call touch is still blocked).
10. **Do not propose and action in the same response** — state the plan, wait for sign-off, then act.
11. **Session notes go in SESSION-LOG.md**, not here. Update this file only when a rule, gotcha, or the current-state snapshot changes.
12. **Show the checklist panel on any multi-step task** (3+ steps). The panel only shows what Claude sends it: load the deferred tool `mcp__checklist-panel__show_steps` via ToolSearch at the start, list the steps in plain English, and update it as each step finishes. Mark follows progress there (missed twice: 18 Oct + 22 Oct 2026).

---

## RUNNING TESTS

```bash
# Terminal 1 — keep running
cd ~/dev/lg-pilates-booking
python3 -m http.server 8000

# Terminal 2
cd ~/dev/lg-pilates-booking/tests-playwright
npm test                   # full suite (reseeds DB automatically)
npm run test:ui            # interactive UI runner
npm run seed               # reseed test DB
npm run schema-check       # verify prod/test schema parity
npm run test-plan          # regenerate TEST-PLAN.md
```

In Claude Code: check port 8000 first (reuse, don't stack), start the server in the background, then `npm test`.
No `--retries` needed. A third reporter (`progress-reporter.js`) writes `tests-playwright/.test-progress.json` for the Claude Code test-progress band (`.claude/skills/test-progress/`, gitignored). It is display-only and never affects results. Known occasional parallel flakes (pass isolated): CU-08, EC-09, WL-02, AC-05, cb-18, cb-30, CB-28, BLW-05, BLW-06. TEST Edge Function blips (an HTML error page instead of JSON — SEC-08, SEC-10, SEC-16, PB-10) are Supabase-side: `gh run rerun <id> --failed`, don't chase them.

---

## KEY FILES

| File | Purpose |
|---|---|
| `index.html` | Single-file front end — all UI and client JS |
| `context.txt` | Full project context — schema, fixtures, front-end detail |
| `SESSION-LOG.md` | Per-session history and reasoning |
| `RELEASE-PLAN.md` | Release plan (website + booking system) |
| `TEST-PLAN.md` | Generated Playwright coverage tracker — never hand-edit |
| `PAYMENT-MODE-SPEC.md` | Stripe integration spec |
| `EMAIL-NOTIFICATIONS-SPEC.md` | Email spec |
| `supabase/functions/` | Edge Function source (stripe-checkout, stripe-webhook, stripe-refund, send-email, lookup-customer-throttled, join-waitlist-throttled; shared code in `_shared/throttle.ts` and `_shared/admin.ts`) |
| `tests-playwright/migrations/` | SQL migrations (latest: 34_data_protection_consent — on TEST and PROD since 23 Oct; 32_practice_full_class is a TEST fixture only, never prod) |
| `tests-playwright/tests/helpers/` | Shared test helpers |
| `.claude/commands/deploy.md` | Deploy pipeline (local only, gitignored) |
| `docs/training-hub/` | Training Hub source (#114): `template.html` lessons, `build.js`, read-only screenshot scripts `capture*.js` (`capture-emails.js` renders the real email templates offline, #120; `capture-messages.js` pictures every pop-up, #123). Published to a claude.ai artifact that is **public: anyone with the link can open it**, so never put real client data in it (URL in memory / SESSION-LOG session 102) |
| `docs/backups/` | Nightly PROD backups (#96): setup + emergency restore guide (README), `backup_reader` role SQL, `table-counts.sql`, `restore-skip.txt`. Jobs: `.github/workflows/db-backup.yml` (02:00 UTC → Cloudflare R2, gpg-encrypted, 30-day lifecycle, HetrixTools heartbeat) and `restore-drill.yml` (Mondays, throwaway supabase/postgres container) |
| `docs/walkthroughs/waitlist/` | Reusable hands-on waitlist walkthrough on PROD (#107): script, `01-setup` / `02`/`03` cancel / `04-teardown` SQL (Mark pastes), `checklist.html` (published checklist artifact) |

---

## TECH STACK

- **Front end**: Single `index.html` — vanilla JS, CSS variables, no build step
- **Database**: Supabase (Postgres) — two projects (test + production), free tier (keep-alive workflow pings both every 3 days)
- **Payments**: Stripe Checkout (Edge Functions: `stripe-checkout`, `stripe-webhook`, `stripe-refund`)
- **Email**: Resend (`send-email` Edge Function) — sender `bookings@lg-pilates.co.uk`. Test mode never calls Resend.
- **Tests**: Playwright (`@playwright/test`) + direct pg (`admin-db.js`)
- **Hosting**: Netlify at `book.lg-pilates.co.uk` (project `lg-pilates-booking`, deploys from the `live` branch, settings in `netlify.toml`). GitHub Pages still serves the old address from `main` until launch session 7.
- **CI**: GitHub Actions (full suite on push)

---

## DATABASE — QUICK REFERENCE

Tables: `classes`, `blocks`, `bookings`, `customers`, `parq`, `settings`, `cancellations`,
`waitlist`, `waitlist_requests` (#110, unconfirmed joins — no anon/auth access), `pending_bookings`, `customer_class_priority`, `catch_up_swaps`, `admin_users`,
`terms_versions` + `data_protection_log` (#90/#91, admin-read only; migration 34 — schema notes in context.txt section 4)

Admin gate: `is_admin()` (checks `admin_users`) — RLS policies use it, not bare `authenticated`. Since #138 `stripe-refund` and `send-email` use it too (`_shared/admin.ts`), so `admin_users` is the ONLY admin list; the `ADMIN_EMAILS` secret is gone.

Key SECURITY DEFINER functions:
- Public (anon): `upsert_customer`, `book_if_available` (6-arg: `p_offer_token` + `p_terms_version`, both optional; migration 34), `check_priority_access`, `has_active_booking_on_block`, `insert_parq`, `get_offer_details`, `booking_confirmed_for_session`, `confirm_waitlist_request` (token from the #110 email)
- Admin only: `record_catch_up_swap`, `offer_waitlist_space`, `release_waitlist_hold`, `admin_delete_block/class/customer`, `admin_remove_from_block`, `admin_parq_retention_preview`, `admin_anonymise_customer_parq`, `admin_export_customer`
- Service role only: `anonymise_stale_parq` (nightly cron, OFF until `settings.parq_retention_months` exists; specs must always pass a customer id), `request_waitlist_join` (public join since #110; creates a request + email), `lookup_customer` and `join_waitlist` (tests seed queues with it; browser goes via the `lookup-customer-throttled` / `join-waitlist-throttled` Edge Functions), `check_rate_limit` (shared per-IP limiter, `rate_limits` table keyed by bucket + IP; IPv6 counted per /64)

Stripe columns on `bookings`: `stripe_payment_intent_id`, `stripe_checkout_session_id` (nullable).
`settings.payment_mode`: `'bank_transfer'` (default) or `'stripe'`. Anon can read only the public settings keys (not `admin_email`).
Stripe secret key + webhook secret: Edge Function env vars only — never in DB or index.html.

Full schema, RLS policies, constraints, triggers: context.txt section 4.

---

## PLAYWRIGHT TEST SUITE — QUICK REFERENCE

Location: `tests-playwright/tests/`
Helpers: `supabase.js` (anon client), `admin-db.js` (direct pg, bypasses RLS), `admin-jwt.js`,
`fixture-lookup.js` (getBlockByRole — never hardcode block IDs), `admin-auth.js`, `booking-flow.js`, `app-url.js`

**Critical rules:**
- Block IDs regenerate on every reseed — always use `getBlockByRole(role)`
- Every CB/AB/PB spec's beforeEach must assert `#test-mode-banner.on` first
- CB specs that reach the reserve button call `resetPaymentMode()` in beforeEach (payment_mode is one global row; ST specs flip it)
- `admin-db.js` required for writes to `settings`, `bookings`, `customers` (RLS blocks anon)
- Read customer phone/type via `getCustomerById`/`getCustomerByEmail` (pg) — `lookup_customer` is no longer anon-callable
- Staging a specific `amount_due`: book, then UPDATE via admin SQL (`book_if_available` ignores `p_amount_due`)
- `settings.admin_email = 'mjones970@live.co.uk'` is baseline state — restore it, never delete it
- Specs that move seat counts / queues build their own class+block and clean up (e.g. WL specs) — don't mutate shared fixture blocks
- `classes` and catch-up swaps are fetched once at page load — `page.reload()` after inserting them
- Specs find fixture classes by **day name** ("the Wednesday class") — a new fixture class must use a day no other fixture class uses (Tuesday taken by class 5; never derive the day from today's date)
- `npm test` automatically reseeds before running

Fixture roles (12 blocks): `mon-past`, `mon-current`, `mon-upcoming`, `mon-full`, `wed-past`,
`wed-upcoming`, `thu-current`, `thu-locked`, `fri-old-past`, `fri-recent-past`, `fri-upcoming`,
`practice-full` (class 5 "Practice – Full Class", Tuesdays, current block full — Training Hub lesson 1.5 uses it)

---

## ADMIN DASHBOARD — QUICK REFERENCE

Sidebar pages: `bookings`, `history`, `byclass`, `clients`, `cancellations`, `catchup`, `waitlist`,
`classes`, `reports`, `settings`, `backup` → nav `#dbnav-<name>`, panel `#dbpage-<name>`.
`loginAsAdmin()` lands on All Bookings (`#dbnav-bookings.on`); it enters via the public footer link `#pub-dashboard-link`.
Navigate with `switchDashPage(name)`.
Below 940px: sidebar hidden, bottom nav (4 slots + More sheet listing every page), expandable-row tables. Same DOM, CSS-only swap.
Ended blocks (`isBlockPast`: end_date < today) show on Booking history only, not All Bookings / By Class.

---

## CURRENT STATE (snapshot — the board is the truth for priorities)

- **Tests**: 379 (session 129 — SD-09 checks the header links; last full green run 26 Dec).
- **Live on production**: full booking flow, Stripe payments + refund sync, catch-up swaps, Booking history, mobile dashboard, **waitlist** (#71 closed) with **email confirmation** (#110, session 107), customer/problem **pop-ups** (#116).
- **Prod Edge Function versions**: send-email v19, stripe-checkout v11, stripe-webhook v13, lookup-customer-throttled v4, join-waitlist-throttled v2, stripe-refund v6.
- **Stripe on prod is still a TEST key** — swap at release Phase 3 ([#30](https://github.com/mjones2420-netizen/lg-pilates-booking/issues/30)).
- **New website LIVE at lg-pilates.co.uk** (DNS cutover 12 Sep 2026). **Release Phases 0 and 1 COMPLETE** (#63, #64 closed 28 Sep). Security audit report done 21 Dec (#23). **Phase 1.5 part 1 done 26 Dec** (#65): booking system live, still hidden, at `book.lg-pilates.co.uk`.
- **Session 109–112:** #98 uptime monitors LIVE and closed (HetrixTools, every 10 min, 3 locations: website, booking-site `health.txt`, PROD DB check). **#90/#91 data protection LIVE on prod 23 Oct** (`dd6f3cd`): migration 34 (Mark pasted), lookup/checkout/webhook deployed, page pushed. Consent tick box + privacy link removed before launch (privacy page parked), so customers see no change; Louise gets Download data / Delete health form / fuller customer delete. **Auto-clear is OFF** until the retention switch-on (12 months, #124): parq CSV export → `admin_parq_retention_preview(12)` → Louise confirms → Mark pastes the settings INSERT (steps on #124). **Session 113:** #121 done (two never-sent admin email designs removed; Settings notification-email wording now "New booking alerts" only); #112 done: Reports / Catch-ups / Waiting lists / Record swap now wait for the dashboard load (`dashLoadPromise`) — the cause of the RP-01, WL-22, CU-02/04/10 flakes; By Class keeps opened classes open across reloads (AC-08 flake); CI actions moved to Node 24 (v5). EC-09, WL-02, AC-05 one-offs with no pattern; follow-up #125 (failed/overlapping dashboard loads, incl. the unchecked startup classes load behind AC-05). **Session 114:** #96 done — nightly encrypted PROD backups to Cloudflare R2 + weekly restore drill, both proven by live runs (details: docs/backups/README.md). **Session 115:** #126 done — GitHub notification emails (all alert issues) now go to Mark's live.co.uk address (GitHub default notifications email; sign-in stays Gmail). **Session 116:** #89 done — "This week" strip at the top of All bookings: each class on its weekday with booked/cap (block running this week, else its next visible block), amber at 1 seat left, red FULL; waitlist-held seats count as taken; empty days get no column; click opens the class on By class. Below 940px (phones, upright iPads) it folds to a one-line summary (Mark chose this over compact rows / swipe). Training Hub lessons 2.1 + 4.4 updated. **Session 117:** #125 done — a failed dashboard load shows "Error loading" on Reports / Catch-ups / Waiting lists instead of £0 / "Unknown"; only the newest load may update the screen. **Session 118:** #95 done — customer-side errors go to Sentry (EU, project `booking-site`), which emails Mark; personal data scrubbed in `scrubErrorEvent`; off in test mode. **Session 119:** #93 done — failed loads show "couldn't load" + Try again (customer timetable no longer claims "No classes available"; dashboard errors get a Try again button). **Session 120:** #97 done — Dependabot (security fixes only), weekly npm audit, CodeQL + weekly alert job that opens a "Security scan found a problem" issue; Tabler icons pinned to 2.47.0 with SRI. **Session 121:** #130 done — email date pills work out the year (`send-email/block-dates.mjs`), so blocks over New Year no longer grey out January; #129 supabase-js 2.120.0 shipped in launch session 1 (14 Dec, 2e9af27). Launch re-planned into numbered sessions (12 since 14 Dec: #132 bookings@ forwarding inserted as session 3): **RELEASE-PLAN.md "Launch sessions"** — Mark says "Start launch session N". **Launch session 1 DONE 14 Dec** (#129 live, GoDaddy hosting cancels 24 May 2027). **Launch session 2 DONE 15 Dec** (#131 test-mode Stripe return links, #123 Training Hub "Messages you'll see" page). **Launch session 3 DONE 21 Dec** (#132: every email's reply-to = the Settings Notification email, `settings.admin_email`; Mark's address until the pilot, switch to Louise = #135; retire M365 = #136). Sessions 4–7 reordered 21 Dec: security audit now comes BEFORE the Netlify move. **Launch session 4 DONE 21 Dec** (#23 audit report). **Launch session 5 DONE 26 Dec** (#138 one admin list; #137 minimum password length 14, two-factor declined by Mark; `noindex` tag live, comes off in session 12 with spec SD-08; #139 closed with no password change). **Launch session 6 DONE 26 Dec** (Netlify site, new address, practice bookings on TEST). **Launch session 7 PART DONE 26 Dec:** security headers (#99, `9ad2317`) and header links (#113, `7be676e`) are on `main` but NOT yet released to `live`. **Next:** the rest of launch session 7 (#65, #104, #140, #23), starting with the release.
- **Open risks / follow-ups**:
  - **[#134](https://github.com/mjones2420-netizen/lg-pilates-booking/issues/134) (High) — Mark Refunded can refund a card payment twice** if Stripe succeeds but the `refunded` flag isn't saved (no idempotency key in stripe-refund). Found by reading the code, not reproduced. Fix before live Stripe keys (launch session 11, card payments while still hidden; opening to everyone is now session 12, last).
  - Keep-alive (#111 fixed): a failing run now opens a "Keep-alive ping failing" issue that emails Mark. GitHub can still silently disable schedules after 60 days of repo inactivity — outside monitor is #98.
  - Free-plan Supabase has no built-in backups — covered by our own nightly backups since #96 (admin logins and cron jobs are not in them; restore guide covers both). Still no leaked-password check (#21).
  - #107 waitlist walkthrough PASSED on prod (1 Oct, 33 steps); re-run due for #116/#110 (now 37 steps).
  - [#113](https://github.com/mjones2420-netizen/lg-pilates-booking/issues/113) — header links now go to `lg-pilates.co.uk` on `main` (`7be676e`); close once released to `live` and checked.
  - Before customer logins (#81): `record_catch_up_swap` has no `is_admin()` check — note on #81.

---

## COMMUNICATION STYLE

- Lead with the headline — one or two sentences max before any detail
- Plain English before technical detail
- One action per response, then wait for confirmation
- When a file is ready: provide ready-to-copy git commands

---

## GIT COMMANDS (standard end-of-session pattern)

```bash
cd ~/dev/lg-pilates-booking
git status
git add index.html context.txt CLAUDE.md SESSION-LOG.md
git commit -m "Short commit title"
git push
```

Adjust `git add` to match what changed. Single-line commit messages — no em-dashes or backticks (zsh quoting).

---

## KNOWN GOTCHAS (full list in context.txt; history in SESSION-LOG.md)

**Deploying**
- **Rollout order: migration → test, deploy functions → test, `npm test`, commit/push, then prod in the same order** (migration → functions → push). Functions need their columns; the suite needs the deployed functions.
- **A push to `main` does NOT update `book.lg-pilates.co.uk`.** Netlify deploys only from the `live` branch, so releases are deliberate: with `main` green and Mark's OK for that release, `git push origin main:live`. Each release costs 15 Netlify credits from 300 a month shared with the website; at zero both sites go offline, so check the balance first. Then hash the page against `git show <sha>:index.html`.
- **`netlify.toml` publishes only `index.html` and `health.txt`.** A new file the page needs must be added to its `cp` line. Never publish the repo root.
- **Security headers live in `netlify.toml` (#99).** They approve exact outside sources, and supabase-js by exact version: change that version in `index.html` and `netlify.toml` together, and add any new outside script, font, image or API there, or the browser blocks it. The local Python server and GitHub Pages don't send these headers, so a normal `npm test` can't catch a mistake: serve the page on port 8000 with the `netlify.toml` headers added, then run the suite.
- **Netlify's "Powered by Netlify" badge** (a `/.netlify/scripts/hud` script added to the page) is switched off in Project configuration → General. If the live hash doesn't match, check that first.
- **A git push does NOT redeploy Edge Functions.** Deploy explicitly: `supabase functions deploy <fn> --project-ref <ref> --use-api`. The CLI is **linked to PROD** — always pass `--project-ref ngzfhamjuviwfwuncrjo` for test.
- **Preserve each project's `verify_jwt`**: PROD stripe-checkout + lookup-customer-throttled + join-waitlist-throttled = `true`; send-email + stripe-webhook = `false` on both (pass `--no-verify-jwt`); TEST stripe-checkout = `false`. Webhook uses HMAC, not JWT — intentional.
- Functions importing `_shared/` deploy fine with the CLI (it uploads the shared file). Via MCP `deploy_edge_function`, pass files as `<fn>/index.ts` + `_shared/throttle.ts` with entrypoint `<fn>/index.ts`.
- **"Invalid access token" from the CLI and both supabase MCP servers = the personal access token in `~/.claude/settings.json` `env` expired** (Dec 2026). Mark makes a new one (Supabase → Account → Access Tokens), replaces it in settings.json and deletes the old one. The running session can use it at once with `export SUPABASE_ACCESS_TOKEN="$(jq -r .env.SUPABASE_ACCESS_TOKEN ~/.claude/settings.json)"`; MCP servers need a restart.
- If `supabase` exits 137 instantly (even `--version`), the binary is being killed by macOS — `brew reinstall supabase` fixes it (session 99).
- Edge Function test/prod parity is NOT checked by `schema-check` — verify manually (`supabase functions download` + diff).
- Type-check an Edge Function before deploying: `cd supabase/functions && deno check <fn>/index.ts` (Deno installed via Homebrew, session 109).
- **Changing anon access to `settings`? Check `.github/workflows/keep-alive.yml` AND the HetrixTools "Database" monitor (#98) first** — both read the public `payment_mode` settings row (the monitor via `?apikey=` in the URL; free HetrixTools can't send headers). The old `lookup_customer` ping broke silently for 5 weeks when that was locked. A failing keep-alive run opens a "Keep-alive ping failing" issue; the monitor emails Mark.
- **Error alerts (#95):** reporting is off under `?env=test` and on local/IP/preview hosts — specs never reach Sentry. Any new place that logs customer data must still pass `scrubErrorEvent` (console.error is reported). Moving host (Phase 1.5) needs no change, but check alerts still arrive. CI is pinned to `ubuntu-24.04` (Playwright chromium had no Ubuntu 26.04 build, Nov 2026) — unpin after a Playwright upgrade.
- `TEST_APP_URL` already contains `?env=test` — append with `&`, never `/?env=test` (that makes `env` ≠ `test` and the page silently talks to PROD). Ad-hoc scripts: wait for `#test-mode-banner.on` before doing anything.
- `TEST_BYPASS_ENABLED` secret exists on TEST only — it's what makes caller-supplied `isTest` safe. Never set it on prod.
- **Never run local tests while a GitHub Actions test run is in progress** (`gh run list --limit 3`). Both use the one TEST database: the local reseed and rate-limit clean-ups break the CI run and vice versa. Session 108's overlap failed the #110 CI run (SEC-16f + 13 flaky) and caused the local WL-08 failures; the next CI run, alone, passed (306 + RP-01 flaky).
- **CI green ≠ site deployed.** Confirm GitHub Pages by hashing the live page against `git show <sha>:index.html`. Stuck build: `POST /repos/{owner}/{repo}/pages/builds`.
- **Security scanners (#97):** Dependabot (security PRs only), `npm-audit.yml` (Mondays) and CodeQL default setup (findings → weekly `code-scanning-alerts.yml` issue). The Playwright job skips `dependabot[bot]` PRs; merge them and the push run tests them. Libraries loaded from a CDN in index.html (supabase-js, Sentry, Tabler) are NOT scanned by any of these — update by hand (#129). Tabler stays on 2.x: 3.x has no root `tabler-icons.min.css`, and changing the version means a new SRI hash.
- Code review reads diffs, it doesn't run the app — always run the full suite for shared-chrome changes (nav, layout).
- **UI/wording changes to index.html can make a Training Hub lesson stale** — deploy.md step 3b checks and republishes the hub (`docs/training-hub/`). Reworded a pop-up? Update its text in `capture-messages.js` (it stops if a message is no longer in index.html) and the R.4 page.

**Database**
- **Claude cannot write to the PROD database** — the Claude Code auto-mode classifier blocks `supabase-prod` writes. Write the SQL, dry-run it on TEST inside a DO block ending in `RAISE EXCEPTION` (rolls back), then Mark pastes it into the Supabase SQL Editor. Make prod SQL all-or-nothing with a safety check that aborts before deleting anything real.
- Changing a function's params or return type = DROP + CREATE (never overload). **DROP wipes the grants** — re-GRANT/REVOKE explicitly and verify.
- Verify a hand-applied prod migration by comparing `md5(pg_get_functiondef(oid))` across test and prod.
- Cascade deletes: delete `waitlist`/`bookings` explicitly before `classes` (FK ordering isn't guaranteed).
- After raw SQL on `bookings`, manually resync `blocks.booked` (trigger won't fire).
- Supabase JS `.update()` without `.select()` swallows errors — always check `error`.
- **Admin pages that draw from dashboard globals** (`bookings`, `dashCustomerMap`, `catchUpSwaps`) must `await waitForDashData()` first (not `dashLoadPromise` directly) — opened early they showed £0 / "Unknown" (#112). It rejects when the load fails: catch it and show the page's "Error loading" state (#125). Only the newest `renderDashboard` run may set globals (`dashLoadSeq`). Spec patterns: `helpers/hold-request.js`, `rp-03-06-dashboard-load-failure.spec.js`.
- One-shot sends / webhook idempotency: atomic `UPDATE ... WHERE x IS NULL/false RETURNING` claim before acting.
- `payment_mode` is NOT reset by reseed (migration 12 handles it).
- Test admin users must be created via the Supabase dashboard, not raw SQL.
- **The Supabase SQL Editor auto-saves every query.** After Mark pastes SQL containing a password (e.g. `backup_reader`), have him delete that saved query.
- **Public repo: backup/restore jobs must never print row data.** Postgres error DETAIL/CONTEXT lines can quote customer rows — `restore-drill.yml` sends pg_restore stderr to a file. No GitHub artifacts for dumps.

**Front end**
- Opening `docs/training-hub/training-hub.html` (or any artifact source) straight from disk shows mojibake ("â€œ") — the file has no charset meta; the artifact publisher adds it. Preview via a copy prefixed with `<meta charset="utf-8">`.
- `toISOString()` shifts local midnight in BST — use `getFullYear()`/`getMonth()`/`getDate()`.
- `blocks.dates[]` are year-less display strings — compute dates from `start_date + i*7 days`.
- iOS: insets via `--safe-top`/`--safe-bottom` (needs `viewport-fit=cover`). A `padding:` shorthand in a media query resets the inset — restate it.
- `navigator.clipboard.writeText` after an `await` is refused by Safari. Never use `window.prompt`/`alert` (freezes automated browsers).
- `.card-when-day` must contain the day name, not the class name.
- Don't reuse the class name `.success` on anything that should show: it's the booking success-view class with `display:none` (made the #116 good-news pop-up invisible). Customer/problem messages use `showNotice()`; `showToast()` is for admin success/progress only.
- `APP_PATH` carries `noemail=1`, so `sendSystemEmail`/`sendWaitlistEmail` never fire in specs. To assert an email is requested, load `APP_PATH_EMAIL` and `page.route` the send-email call.
- Book button labels must be "Book Current Block" / "Book Next Block" (booking-flow.js clicks by text).
- Dashboard uses a sidebar, not tabs — old `#tab-*` selectors don't exist.
- Public vs admin pages share one `<nav>`; variants toggle via `body:has(#pg-schedule.on)`. Public palette is scoped by CSS variable overrides on `#pg-schedule`/`#overlay`.
