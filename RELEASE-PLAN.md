# LG Pilates — Release Plan
### New website + phased booking-system rollout

Last updated: 26 Dec 2026 · Written with Claude Code (session 62, revised sessions 84/96/100/124/125/127/128)

> **This is the single source of truth for the whole release — both the website and the booking system.**
> Tracked by [#70](https://github.com/mjones2420-netizen/lg-pilates-booking/issues/70) → phase issues #63–#69.
> The website repo's deploy ticket (`lg-pilates-website` #22) has been folded into Phase 1 / [#64](https://github.com/mjones2420-netizen/lg-pilates-booking/issues/64) and closed. Do not create parallel deploy tickets in either repo.

**The journey in one line:**
New website (customers email Louise, same as today) → private pilot of the booking system with a few trusted customers (bank transfer, hidden) → card payments switched on and tested (still hidden) → booking system for everyone. (Old GoDaddy hosting already cancelled.)

**Hidden until the very last step (Mark, 21 Dec 2026):** from the move to Netlify until session 12, nothing on the website links to the booking system and Google is told to ignore it. Only people Louise sends the link to should know about it. Card payments are tested while it is still hidden.

**Who does what:** each step is tagged **MARK** (you, usually in a dashboard), **CLAUDE** (done in a Claude Code session with your approval), or **LOUISE**.

**How to use this:** work top to bottom. Don't start a phase until the previous phase's **GATE** is met. Every phase has a **ROLLBACK** box — if something goes wrong, do that and you're back to safety.

---

## Launch sessions — "Start launch session N" (agreed 13 Dec 2026)

The phases below, cut into working sessions. Mark starts one by saying **"Start launch session N"**. The [Launch steps overview](https://claude.ai/artifact/VdarGrhxZgy1iBcJwHVso3) page is the simple view: the next session in full, plus flows for the route to live and progress so far. The detail stays here. Sessions 1–8 = pilot-ready, target 31 Dec 2026 (may slip into early January over Christmas). Mark each session ✅ here and on the overview page when it finishes.

| # | Session | What we do | Tickets | Mark brings |
|---|---------|-----------|---------|-------------|
| 1 | ✅ **DONE 14 Dec 2026.** Ship the database code update + cancel GoDaddy hosting | #129 update is done (13 Dec, uncommitted: supabase-js 2.39.3 → 2.120.0 with SRI, 369/369 green). Re-review the one change made after the review (`db: { retry: false }`), Mark does a practice card payment on TEST, ship with his OK. Then step 31 DNS check (nothing else on `160.153.0.161`), Mark cancels web hosting only (keep domain, DNS, M365), test email | #129, #69 | Practice card payment, GoDaddy login |
| 2 | ✅ **DONE 15 Dec 2026.** "Messages you'll see" page + fix practice-payment return screen | Fix #131 first (test-mode payments lose `env=test` on the Stripe return, so the page checks PROD and wrongly says "couldn't secure your place"; full pipeline + new spec). Then screenshot every pop-up on TEST, explain each, add to Training Hub, republish | #131, #123 | A read-through |
| 3 | ✅ **DONE 21 Dec 2026.** Booking email replies go to an inbox someone reads | Live (1ca9cc8): booking emails still come from bookings@, but replies go to the Notification email in the dashboard Settings (Mark's until the pilot). Proven with real bookings on the live site. Split out: #135 (session 9) and #136 (see below) | #132 | — |
| 4 | ✅ **DONE 21 Dec 2026.** Security check: report | Deep whole-system audit; report only, nothing changed. Verdict: foundations sound — every live break-in attempt on TEST (reading other people's data, admin-only actions, email relay, price tampering) was refused. 8 findings: 4 already ticketed (#134, #124, #104, #23), 4 new ones raised in a new **Security Review** board column — #137 admin login (longer password; Mark decided against two-factor on 25 Dec; leaked-password check needs a paid Supabase plan, so parked), #138 one admin list, #139 rotate the backup login, #140 trim old trusted addresses. Visual report produced for Mark | #23, #137–#140 | Report read; fixes chosen for session 5 |
| 5 | ✅ **DONE 26 Dec 2026.** Security fixes | #138 one admin list (live 25 Dec). #137: minimum password length on PROD raised from 6 to 14; Mark confirmed the dashboard password already meets it, so it was not changed. `noindex` tag live on the booking page (`3372ed5`, spec SD-08). #139 closed after review with no password change (no sign of exposure; change it only if it is ever exposed). #140 waits for the move (sessions 6-7). #23 stays open until the re-check in session 7 | #23, #137, #138, #139 | Done |
| 6 | ✅ **DONE 26 Dec 2026.** Move part 1: new address | Credits decision: stay on the free plan and release only on purpose (Netlify deploys from the `live` branch, never `main`). Netlify site `lg-pilates-booking` created, `book.lg-pilates.co.uk` live with HTTPS, all five browser-facing Edge Functions on test and prod accept the new address, practice bookings passed on the TEST database. #65 stays open for session 7 | #65 | Done |
| 7 | **PART DONE 26 Dec 2026.** Move part 2: finishing touches + short security re-check | **Done, on `main`, not yet released to the live address:** 19a security headers and 19b header links (practice card payment passed). **Still to do:** release and check on the real address, then the rest. Full list: steps 19a/19b/19c/19: security headers (full suite + Stripe test), the booking page's own header links (they go FROM the booking page TO the website; the website still doesn't link to the booking system), HetrixTools repoint, `DASHBOARD_URL`; then turn off the old GitHub Pages address and make the repo private. Finish with a short re-check of only what the move changed: headers, noindex on every address it answers on (including `.netlify.app`), no link from the website, allowed origins, Stripe return links, DNS, nothing private being served. Then close #23 | #99, #113, #65, #104, #23 | Practice card payment, HetrixTools + GitHub settings |
| 8 | Pilot-readiness checks | Prod waiting-list walkthrough re-run, step 19d Netlify credit check, Louise's bank details + dashboard practice, decide #124 and #115 | #3, #124, #65, #115 | Mark + Louise, ~1 hour |
| 9 | Start the private pilot | Steps 20–22: **switch the Notification email in the dashboard Settings from Mark's to Louise's (moves both alerts and customer replies), then check a reply reaches her inbox and not junk, #135**, `payment_mode` → `bank_transfer` (Mark pastes), real test booking, Louise invites regulars | #66, #135 | Mark + Louise, list of regulars |
| 10 | Pilot check-in (repeat) | Step 23: fix pilot feedback, every week or two for 1–2 blocks | #66 | Louise's feedback |
| 11 | Card payments on, still hidden | Fix #134 first (Mark Refunded clicked twice could refund a card payment twice), then steps 27–30: live Stripe keys, `payment_mode` → `stripe`, one real card booking and refund. No link from the website and still `noindex`. The setting is one-or-the-other, so the pilot group pays by card from here | #134, #68, #30 | Stripe login, a bank card |
| 12 | Open to everyone + wrap-up | Only when Mark and Louise are happy with cards: steps 24–26 (Book buttons, page wording, remove `noindex`), revisit one-page booking, then close #70 and the phase issues, update both roadmap pages | #67, #15, #70 | Sanity login |

### High and Medium tickets not tied to a session (checked against the board 21 Dec 2026)

Every other High or Medium ticket is in the table above. #70 is the parent ticket and closes in session 12.

| Ticket | Priority | When |
|---|---|---|
| #115 Built-in step-by-step guide in the practice copy | Medium | Written as "before the pilot", but nothing depends on it. Mark to decide in session 8: build it before session 9, or leave until after launch |
| #136 Retire the paid Microsoft 365 bookings@ inbox | Medium | Any time, but auto-renew must be off before **6 Jun 2027**. Website ticket `lg-pilates-website` #57 (Medium, website board) must be live first |
| #14 Reports: month-by-month bookings and revenue chart | Medium | After launch: needs a few months of real bookings to be useful |

---

## Key facts (checked 04 Jul 2026 — these answer your big questions)

- **Your email will NOT break.** lg-pilates.co.uk email is Microsoft 365, bought through GoDaddy but a completely separate product from the web hosting. As long as you keep (1) the domain registration, (2) the DNS settings, and (3) the Microsoft 365 subscription, email works forever — even after the web hosting is cancelled. **Update 21 Dec 2026:** once #136 is done we plan to let (3) lapse on 6 Jun 2027. Booking and website emails keep sending, because they go through Resend; only the bookings@ inbox ends.
- **We are NOT moving DNS away from GoDaddy.** The domain's nameservers stay at GoDaddy. We only change two records (the ones that say "the website lives here") to point at Netlify. The email records are never touched. This also makes rollback trivial.
- **Stripe needs nothing removed for the bank-transfer phase.** When `payment_mode` is set to `bank_transfer`, the booking page never contacts Stripe at all — the Stripe keys just sit there unused. No secrets to delete.
- **"Hidden" means unlinked and invisible to Google, not password-protected.** Anyone with the exact URL could reach the booking site during the quiet/pilot phases. That's fine for our purposes — just don't post the URL anywhere public.
- Current DNS values (needed for rollback): website A record = `160.153.0.161`, `www` points at the main domain.

---

## Phase 0 — Pre-flight security (do once, before anything else)

| # | Who | Step |
|---|-----|------|
| 1 | MARK | ✅ **DONE (session 66).** Disable public signups on BOTH Supabase projects ([#43](https://github.com/mjones2420-netizen/lg-pilates-booking/issues/43) — critical). Verified via `GET /auth/v1/settings`: `disable_signup: true` on prod and test. |
| 2 | MARK + CLAUDE | ✅ **DONE — remainder dropped (28 Sep 2026).** Token rotated and prod-write auto-allow removed ([#102](https://github.com/mjones2420-netizen/lg-pilates-booking/issues/102) closed, sessions 86–89). Moving the token into the macOS Keychain was **dropped as overkill**: the token has to be loaded into the process anyway, so a Keychain adds little. Verified instead: FileVault on, `~/.claude/settings.json` not in git or cloud-synced, file tightened to owner-only (`chmod 600`). Routine: rotate the token yearly. Not a Phase 3 gate. |
| 3 | CLAUDE | ✅ **DONE (session 85).** Old site archived to `docs/archive/`. |
| 4 | MARK | ✅ **DONE.** Netlify, GoDaddy, and M365 logins confirmed (session 85). |

**GATE:** ✅ **MET.** **Phase 0 COMPLETE** — [#63](https://github.com/mjones2420-netizen/lg-pilates-booking/issues/63) closed 28 Sep 2026.

---

## Phase 1 — New website live · booking still "email Louise"

The Astro website replaces lg-pilates.co.uk. Customers book exactly as they do today: they read the site and email Louise. No visible booking system.

### 1a. Get the site ready (Claude Code sessions in the website project) — ✅ ALL DONE

| # | Who | Step |
|---|-----|------|
| 5 | CLAUDE | ✅ **DONE** (website #36). Netlify adapter added — `astro.config.mjs` uses `@astrojs/netlify`. The site is `output: 'server'` and won't run on Netlify without it. |
| 6 | CLAUDE | ✅ **DONE** (website #35). "How to Book" page live at `/how-to-book-a-pilates-block` — email/enquiry-form instructions, no link to the booking system. Deliberately uses the old WordPress URL for SEO parity. |
| 7 | CLAUDE + MARK | ✅ **DONE.** Website project is in git and pushed to `lg-pilates-website`; `main` current at `761fde2`. `.env` is git-ignored. |
| 7a | CLAUDE | ✅ **DONE** (`da74a59`). `netlify.toml` at the repo root: `command = "npm run build"`, `publish = "dist"`, `NODE_VERSION = "24"`. **The Node pin matters** — `package.json` needs Node ≥22.12 and Netlify won't reliably honour `engines.node`; without the pin the first deploy can fail or silently build on the wrong Node. |

> **Security headers note:** they live in `src/middleware.ts`, **not** in `netlify.toml`'s `[[headers]]` block. `[[headers]]` never applies to server-rendered (SSR function) responses, which is every page on this site. Don't "helpfully" move them (website #43).

**Pre-cutover gate — SEO fields:** every SEO field built in website #41 is currently empty in Sanity (no meta descriptions, no default share image, no custom robots.txt). Nothing is broken — `resolveSeo()` falls back to hardcoded defaults — but whatever is live at cutover is what Google indexes and shows as the search snippet. Tracked as a website-repo issue; **must be closed before step 13.**

### 1b. Deploy to Netlify

| # | Who | Step |
|---|-----|------|
| 8 | MARK (Claude guiding) | Netlify → "Add new site" → "Import an existing project" → GitHub → pick `lg-pilates-website`. `netlify.toml` supplies the build settings; don't override them in the UI. |
| 9 | MARK | Netlify → Site settings → Environment variables. Add **all four** (values from the project's local `.env`), then redeploy: |
| | | • `PUBLIC_SANITY_PROJECT_ID` — missing = no content loads |
| | | • `PUBLIC_SANITY_DATASET` — missing = no content loads |
| | | • `SANITY_API_READ_TOKEN` — missing = drafts/private reads fail |
| | | • `RESEND_API_KEY` — **missing = both enquiry forms silently stop sending** (the `/api/send-enquiry` relay, website #40). Value = the `lg-pilates-website` sending-only key on the existing Resend account. |
| 10 | MARK (Claude guiding) | In Sanity's settings, add the new site's URL to the allowed (CORS) origins so the embedded content editor at `/admin` works. |
| 11 | MARK + LOUISE | Test everything on the temporary `something.netlify.app` address: every page, editing content via `/admin`, and on a phone. |
| 11a | CLAUDE + MARK | **Verify on the preview URL before touching DNS.** Actually submit both enquiry forms and confirm the emails arrive (not junk). Check the security headers are present on a real page response. Run Lighthouse against the Netlify URL — the local #21 run scored 86–92 on performance only because there was no CDN in front of it. |

### 1c. Point the domain (GoDaddy DNS — nameservers do NOT change)

⚠️ **Step 13 is the point of no return.** The moment DNS moves, `lg-pilates.co.uk` stops serving the old WordPress site. Everything up to here is invisible and reversible. Confirm with Mark immediately before running it — never unattended.

| # | Who | Step |
|---|-----|------|
| 12 | MARK | ✅ **DONE (session 96, 12 Sep 2026).** Custom domains `lg-pilates.co.uk` and `www.lg-pilates.co.uk` added in Netlify. |
| 13 | MARK | ✅ **DONE (session 96).** GoDaddy DNS: `@` A record → `75.2.60.5`, `www` CNAME → `new-lg-website.netlify.app`. Email records untouched. |
| 14 | MARK + CLAUDE | ✅ **DONE (session 96).** Both domains serving the new site with HTTPS. Email tested and working. `robots.txt` flipped to `Allow: /`. Sanity CORS origin added for `lg-pilates.co.uk`. |

**GATE:** ✅ **MET (28 Sep 2026).** Site live since 12 Sep; Mark confirmed stable and happy after 16 days. **Phase 1 COMPLETE** — [#64](https://github.com/mjones2420-netizen/lg-pilates-booking/issues/64) closed. **Keep paying for GoDaddy hosting until Phase 4** — it's still the rollback.

> **ROLLBACK (Phase 1):** GoDaddy DNS → set the `@` A record back to `160.153.0.161` and `www` back to pointing at `@`. The old website returns within the hour. Email is never affected either way.

---

## Phase 1.5 — Booking system onto Netlify, still hidden (do during the Phase-1 quiet period)

Moves the booking system from GitHub Pages to its final home at `book.lg-pilates.co.uk`, so it's tested on its real address before any customer sees it. **Now unblocked** (Phase 1 closed 28 Sep 2026).

> ✅ **DECIDED 26 Dec 2026: Netlify credits.** Stay on the free plan and deploy only on a deliberate release. Netlify's production branch is `live`; pushes to `main` never deploy there. Free plan = 300 credits per cycle (resets on the 7th), shared by every site on the account; each production deploy = 15 credits; **at zero, every site on the account goes offline, the website included.** Measured 26 Dec: the website used 64.2 credits in 19 days (30 of them deploys). Estimate for both sites at 4 releases each a month: about 180 of 300. Check the balance before each release.
>
> **To release the booking site:** tests green on `main`, Mark says release, then `git push origin main:live`.

| # | Who | Step |
|---|-----|------|
| 15 | CLAUDE + MARK | ✅ **DONE 26 Dec 2026.** Netlify site `lg-pilates-booking` created from the `live` branch. `netlify.toml` publishes only `index.html` and `health.txt`, so notes, SQL and tests are not served (spot-checked: 404). `noindex` tag confirmed. The free-plan "Powered by Netlify" badge is switched off in Project configuration → General. |
| 16 | MARK | ✅ **DONE 26 Dec 2026.** GoDaddy CNAME `book` → `lg-pilates-booking.netlify.app`; custom domain added in Netlify; HTTPS certificate issued. Website and email records unchanged. |
| 17 | CLAUDE | ✅ **DONE 26 Dec 2026.** Deployed stripe-checkout, stripe-refund, send-email, lookup-customer-throttled and join-waitlist-throttled accept `https://book.lg-pilates.co.uk` on test and prod, and don't accept a made-up address. Practice bookings on the new address against TEST: bank transfer saved with its health form; card booking reached Stripe's test page with the right return link. No payment made: the full practice payment is in session 7. |
| 18 | — | Reminder: hidden = unlinked + no Google, **not** password-protected. Don't share the URL publicly. |
| 19a | CLAUDE | **BUILT AND TESTED 26 Dec 2026 (`9ad2317`), not yet released.** Full suite and a practice card payment passed with the headers on. After the release, check the headers on the real address. Add browser security headers (CSP etc.) to the booking site — GitHub Pages can't, Netlify can ([#99](https://github.com/mjones2420-netizen/lg-pilates-booking/issues/99)). CSP must allow Stripe + Supabase; full suite + manual Stripe test after. |
| 19b | CLAUDE | **BUILT AND TESTED 26 Dec 2026 (`7be676e`), not yet released.** Swap the 9 header links from `new-lg-website.netlify.app` to `lg-pilates.co.uk` ([#113](https://github.com/mjones2420-netizen/lg-pilates-booking/issues/113)). |
| 19c | MARK + CLAUDE | **Repoint the HetrixTools "Booking site" monitor** ([#98](https://github.com/mjones2420-netizen/lg-pilates-booking/issues/98)) from the GitHub Pages `health.txt` to `https://book.lg-pilates.co.uk/health.txt` (the file is already in the repo root, so it ships with the first Netlify deploy). Every 10 min from 3 locations ≈ 3 Netlify credits/month — never point it at the full page (~400 KB). Delete or pause the old Pages monitor. |
| 19d | CLAUDE + MARK | **Check the database backups don't use Netlify credits** ([#96](https://github.com/mjones2420-netizen/lg-pilates-booking/issues/96)). The nightly backup and weekly restore drill run on GitHub Actions and never commit to the repo, so they shouldn't trigger Netlify deploys. After the first week on Netlify, confirm the deploy log shows no deploys at 02:00 or 05:00 UTC and that credit use hasn't jumped. No "ignore" rule is needed for `docs/`, `.github/` or `tests-playwright/`: only the `live` branch deploys. |
| 19 | CLAUDE | Update `DASHBOARD_URL` and `DEFAULT_APP_URL` (the fallback for waiting-list offer links) in `send-email` (test + prod) from the GitHub Pages address to `book.lg-pilates.co.uk`, then redeploy. Fixes the admin alert email's "View in dashboard" link ([#77](https://github.com/mjones2420-netizen/lg-pilates-booking/issues/77)). |

> **ROLLBACK (Phase 1.5):** nothing customer-facing changed — delete the `book` DNS record if needed and the old GitHub Pages address still works.

---

## Phase 2a — Private pilot · a few trusted customers · bank transfer

Louise hand-picks a small group to book through the system for real. Everyone else keeps emailing her — they never see the booking site.

**GATE before starting:** Phase 0 step 1 done (✅ #43 closed) · Louise's **real bank details entered** in admin Settings ([#3](https://github.com/mjones2420-netizen/lg-pilates-booking/issues/3)) · Louise trained on the dashboard (marking payments received, and the catch-up swaps guide PDF).

| # | Who | Step |
|---|-----|------|
| 20 | MARK approves → CLAUDE | Flip production `payment_mode` from `stripe` to `bank_transfer` (one settings change, done together in a session). Stripe keys stay in place, simply unused. **This must happen before any pilot customer books** — their bookings are real: real classes, real bank transfers, real confirmation emails. |
| 21 | MARK + LOUISE | Do one full test booking yourselves first: book a class, check the confirmation email arrives with the right bank details, pay, and have Louise mark it paid in the dashboard. |
| 22 | LOUISE | Pick a handful of trusted regulars and send them the `book.lg-pilates.co.uk` link directly (email/WhatsApp). Ask them to book their next block through it and say what's confusing. |
| 23 | LOUISE | Process their bookings normally and collect feedback for 1–2 booking cycles. Claude fixes anything the pilot surfaces. |

**Strongly recommended before the pilot** (High on the board, not formal gates yet — Mark's call): keep-alive ping fixed + uptime alerts ([#111](https://github.com/mjones2420-netizen/lg-pilates-booking/issues/111)) · automatic backups ([#96](https://github.com/mjones2420-netizen/lg-pilates-booking/issues/96)) · PAR-Q data-protection rules ([#90](https://github.com/mjones2420-netizen/lg-pilates-booking/issues/90) — before real health data is collected) · error alerts ([#95](https://github.com/mjones2420-netizen/lg-pilates-booking/issues/95), Medium).

**GATE:** pilot customers booked and paid successfully, feedback dealt with, Louise comfortable running the dashboard day-to-day.

> **ROLLBACK (Phase 2a):** message the pilot group to go back to emailing Louise. Honour any bookings already made. Nothing public changed — no deploy, no DNS, nothing to undo.

---

## Phase 3 — Stripe card payments on · still hidden (runs BEFORE Phase 2b since 21 Dec 2026)

**GATE before starting:** the pilot went well and you and Louise are happy with it · #134 fixed · the booking site is still unlinked and `noindex` · the Stripe account is activated for live payments. (The old Phase 0 step 2 Keychain item was dropped 28 Sep 2026 — no longer a gate.)

| # | Who | Step |
|---|-----|------|
| 27 | MARK | In the Stripe dashboard (live mode): copy the **live secret key**, and create a **live webhook endpoint** pointing at the production `stripe-webhook` function — copy its signing secret. |
| 28 | MARK approves → CLAUDE | Swap the production Edge Function secrets from the test key to the live key + live webhook secret ([#30](https://github.com/mjones2420-netizen/lg-pilates-booking/issues/30)), and update the publishable key in Settings to the live `pk_live` one. |
| 29 | MARK approves → CLAUDE | Flip production `payment_mode` back to `stripe`. |
| 30 | MARK | Make one real low-value card booking yourself, then refund it from the dashboard — this proves checkout, the webhook, and the refund path all work live. |

> **ROLLBACK (Phase 3):** flip `payment_mode` back to `bank_transfer` — takes effect instantly, no deploy, no DNS. Refund any card payments already taken (via the dashboard, or manually in Stripe if needed).

---

## Phase 2b — Full launch · booking system for everyone · card payments (the last step)

| # | Who | Step |
|---|-----|------|
| 24 | MARK (or CLAUDE) | **Point every Book button at the booking system — no code change, no deploy.** In Sanity Studio (`lg-pilates.co.uk/admin`) → Site Settings → set `bookingUrl` to `https://book.lg-pilates.co.uk` and publish. The website was built for this flip (website #35): `BOOK_URL` falls back to the internal How-to-Book page while the field is empty, and `getSiteChrome().bookExternal` makes the links open in a new tab once it's set. Live within seconds. |
| 25 | CLAUDE | Review the "How to Book" page copy so it reads correctly now that the buttons go to the booking system (the block-enquiry form can stay as a fallback — Mark's call at the time). |
| 26 | CLAUDE | Remove the `noindex` tag from the booking site so Google can find it, and delete spec SD-08, which checks for it. |

**Before starting 2b:** card payments tested with a real booking and refund (Phase 3) · waiting-list fake-join fix ([#110](https://github.com/mjones2420-netizen/lg-pilates-booking/issues/110)) · second full security audit ([#23](https://github.com/mjones2420-netizen/lg-pilates-booking/issues/23)).

**GATE:** bookings flowing smoothly from the general public for an agreed period (suggest one full block cycle).

> **ROLLBACK (Phase 2b):** clear `siteSettings.bookingUrl` in Sanity and publish — every Book button reverts to the internal email-Louise page instantly. No deploy, no DNS, no database change. Re-hide the booking site if you want it invisible again. Honour existing bookings.

---

## Phase 4 — Cancel GoDaddy hosting (only after Phase 1 has been stable 30+ days)

Earliest: **~12 Oct 2026** (website live 12 Sep + 30 days). Independent of the booking-system phases.

| # | Who | Step |
|---|-----|------|
| 31 | MARK (Claude guiding) | ✅ **DONE 14 Dec 2026** (all 24 records checked, none on `160.153.0.161`). Check GoDaddy DNS for any other records still pointing at the old hosting IP (`160.153.0.161`). If any exist, work out what they were for before proceeding. |
| 32 | MARK | ✅ **DONE 14 Dec 2026**: hosting set to cancel 24 May 2027 (domain renews 24 May 2027, M365 renews 6 Jun 2027); test email sent and received. **After 24 May 2027: send one more test email.** Cancel the **web hosting product only**. **KEEP: the domain registration, the DNS zone, and the Microsoft 365 email subscription.** Afterwards, send/receive a test email to confirm mail still works (it will — different product). |

⚠️ Note: once hosting is cancelled, the Phase-1 rollback (restoring the old site) is gone. Only do this when the new site has clearly stuck.

---

## Quick answers to the original questions

- **How do I get the Astro site onto Netlify?** Steps 5–11a. Steps 5–7a are already done; what's left is importing the repo into Netlify, setting the **four** environment variables, and testing on the preview URL.
- **How do I point the domain?** Steps 12–14a: two record changes in GoDaddy DNS. Nameservers and email records untouched.
- **How do customers get from the website to the booking system?** One Sanity field (`siteSettings.bookingUrl`) at Phase 2b, step 24. No code change, no deploy — and clearing the field is the rollback.
- **What happens to GoDaddy hosting?** Keep paying for it as the rollback until the new site is proven (30+ days), then cancel hosting only — Phase 4.
- **Will GoDaddy email still work?** Yes. It's Microsoft 365, separate from hosting. Keep the domain, DNS, and M365 subscription and nothing changes. (From 6 Jun 2027 the inbox is due to be retired: see #136.)
- **Does Stripe need anything removed for bank-transfer mode?** No. `payment_mode = bank_transfer` means Stripe is never contacted. Keys sit unused until Phase 3 (session 11, before the public launch).
- **What's the rollback?** Every phase has its own box above. The nuclear option at any point before Phase 4: restore the two DNS records → old website and email-Louise booking, exactly as today.
