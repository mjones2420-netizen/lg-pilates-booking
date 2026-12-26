# LG Pilates Booking System — Test Plan

**Last updated:** 26 Dec 2026
**Total tests:** 379
**Test framework:** Playwright
**Test database:** `lg-pilates-test` (Supabase project `ngzfhamjuviwfwuncrjo`)

This document is generated from the live suite — do not edit by hand. Regenerate
after adding or removing tests:

```bash
cd tests-playwright
npm run test-plan
```

The full suite reseeds the test database automatically before running:

```bash
cd tests-playwright
npm test                 # full suite
npm run test:ui          # interactive UI runner — step through any test
npx playwright show-report   # video, trace and screenshots after a run
```

> Historical detail — the old Excel scenario tables, per-tab coverage tracker,
> build batches, and long-form per-test write-ups — now lives in
> `TEST-PLAN-HISTORY.md`.

---

## Smoke — 13 tests

| Spec file | Test |
|---|---|
| `smoke-01-anon-reads.spec.js` | anon can SELECT from classes and sees the 5 seed classes |
| `smoke-01-anon-reads.spec.js` | anon can SELECT from blocks and sees 12 seed blocks |
| `smoke-01-anon-reads.spec.js` | anon can SELECT from settings and sees bank details (but NOT admin_email) |
| `smoke-02-anon-rpcs.spec.js` | lookup_customer is no longer anon-callable directly (#35 follow-up) |
| `smoke-02-anon-rpcs.spec.js` | check_priority_access returns TRUE for manual priority grant |
| `smoke-02-anon-rpcs.spec.js` | has_active_booking_on_block returns FALSE for a non-existent booking |
| `smoke-03-rls-enforcement.spec.js` | anon cannot SELECT from bookings |
| `smoke-03-rls-enforcement.spec.js` | anon cannot SELECT from customers |
| `smoke-03-rls-enforcement.spec.js` | anon cannot SELECT from cancellations |
| `smoke-03-rls-enforcement.spec.js` | anon cannot INSERT into bookings directly (grant blocks write) |
| `smoke-04-ui-page-loads.spec.js` | page loads and shows at least one class card |
| `smoke-04-ui-page-loads.spec.js` | page shows all three seeded class days |
| `smoke-04-ui-page-loads.spec.js` | TEST MODE banner is visible (proves env switch is active) |

## Client Booking (CB) — 39 tests

| Spec file | Test |
|---|---|
| `cb-01-new-client-happy-path.spec.js` | CB-01 / CB-12 — new client completes full 4-step booking and record lands in DB |
| `cb-01-new-client-happy-path.spec.js` | CB-21 — step indicator shows 4 pips for new client |
| `cb-01-new-client-happy-path.spec.js` | CB-28 — payment step shows "Step 4 of 4" for new client |
| `cb-01-new-client-happy-path.spec.js` | CB-04 — modal subtitle shows correct block |
| `cb-01-new-client-happy-path.spec.js` | CB-05 — payment reference shows name and class day |
| `cb-01-new-client-happy-path.spec.js` | CB-07 — capacity bar updates after booking |
| `cb-01-new-client-happy-path.spec.js` | CB-33 — PAR-Q record created for new client booking |
| `cb-02-parq-yes-shows-details.spec.js` | answering Yes to a PAR-Q question reveals the details textarea |
| `cb-03-returning-client-skips-parq.spec.js` | returning client jumps from Step 1 directly to Step 3 (Payment), skipping medical and emergency contact |
| `cb-06-required-fields-validation.spec.js` | empty Step 1 fields block advance and show validation errors |
| `cb-08-tcs-button-disabled-by-default.spec.js` | Reserve button starts disabled with hint visible at Step 3 entry |
| `cb-09-tcs-checkbox-enables-button.spec.js` | Ticking T&Cs enables Reserve button and hides hint |
| `cb-10-tcs-untick-disables-button.spec.js` | Unticking T&Cs returns button to disabled and reveals hint |
| `cb-11-tcs-resets-on-back-and-return.spec.js` | T&Cs checkbox is cleared when returning to Step 3 after Back |
| `cb-13-tcs-returning-client-completes-booking.spec.js` | Returning client books fri-upcoming after agreeing to T&Cs |
| `cb-14-step-indicator-on-open.spec.js` | opens with 4-pip layout, pip 1 active, pips 2-4 dim |
| `cb-15-step1-ticks-on-advance.spec.js` | pip 1 ticks, pip 2 activates, connector 1 done, modal scrolls top |
| `cb-16-step2-ticks-on-advance.spec.js` | pips 1 and 2 ticked, pip 3 active, connectors 1 and 2 done |
| `cb-16b-step3-ticks-on-advance.spec.js` | pips 1, 2 and 3 ticked, pip 4 active, all connectors done |
| `cb-17-back-from-payment.spec.js` | pip 4 dims, pip 3 reactivates, pips 1 and 2 keep ticks |
| `cb-18-returning-client-2step.spec.js` | pip 1 ticks, pip 2 (Payment) active, pips 3 and 4 hidden |
| `cb-19-returning-back-from-payment.spec.js` | returns to Step 1, pip 1 reactivates, layout still 2-step |
| `cb-20-modal-reopen-resets.spec.js` | reopened modal returns to step 1, all ticks cleared, 4-step layout |
| `cb-22-medical-step-layout.spec.js` | Step 2 shows banner, age, 12 questions, print name and declaration checkbox |
| `cb-23-age-validation.spec.js` | blank age blocks advance with "Age is required" validation |
| `cb-23-age-validation.spec.js` | age under 18 blocks advance with "at least 18" validation |
| `cb-24-declaration-required.spec.js` | un-ticked declaration blocks advance with validation toast |
| `cb-25-emergency-step-label.spec.js` | emergency contact step shows correct label, active pip 3, and only contact fields |
| `cb-26-emergency-phone-validation.spec.js` | short phone number triggers validation toast and blocks advance to payment |
| `cb-27-back-nav-emergency-to-details.spec.js` | back nav from emergency contact preserves data and updates pip state correctly |
| `cb-29-sticky-header.spec.js` | modal header stays visible after scrolling the medical form |
| `cb-30-medical-form-scrollable.spec.js` | all medical form content is reachable by scrolling the modal |
| `cb-31-duplicate-booking-already-booked-screen.spec.js` | returning client already booked on this block sees the already-booked screen |
| `cb-32-returning-client-not-on-block-welcome-back.spec.js` | returning client not yet on this block sees welcome-back message and proceeds to payment |
| `cb-34-rebook-after-success.spec.js` | modal opens cleanly after closing success screen from a prior booking |
| `cb-35-notice-popup.spec.js` | CB-35 — Stripe cancel return shows a notice that stays until OK is pressed |
| `cb-35-notice-popup.spec.js` | CB-36 — Escape and a backdrop tap each close the notice |
| `cb-35-notice-popup.spec.js` | CB-37 — a notice over an open booking form leaves the form intact |
| `cb-35-notice-popup.spec.js` | CB-38 — good news shows a green tick, a problem shows the info icon |

## Priority Booking (PB) — 16 tests

| Spec file | Test |
|---|---|
| `pb-01-locked-window-not-open-yet.spec.js` | locked-window class card shows the disabled Not Open Yet button and 3-row info panel |
| `pb-02-priority-window-email-gate-shown.spec.js` | priority-window class card shows the email gate and Check My Priority button |
| `pb-04-priority-denied-ineligible-email.spec.js` | ineligible email entered into the priority gate is denied with the standard-open message |
| `pb-05-standard-window-direct-book.spec.js` | Friday card in the standard window shows a direct Book button and no priority gate |
| `pb-06-grant-manual-priority.spec.js` | grants Manual priority and the UI + DB both reflect the change |
| `pb-07-remove-manual-priority.spec.js` | removes Manual priority and the UI + DB both reflect the change |
| `pb-08-manual-priority-allows-early-access.spec.js` | client without a previous-block booking is denied access until admin grants Manual, then allowed |
| `pb-09-reserved-booking-priority-denied.spec.js` | client with only a reserved booking on the previous block is denied priority access |
| `pb-10-confirmed-booking-priority-granted.spec.js` | eligible client enters email in gate and proceeds through to a completed priority booking |
| `pb-x1-gate-input-validation.spec.js` | empty email: shows validation error, does not call RPC |
| `pb-x1-gate-input-validation.spec.js` | whitespace-only email: shows validation error, does not call RPC |
| `pb-x1-gate-input-validation.spec.js` | missing @ symbol: shows validation error, does not call RPC |
| `pb-x2-prefill-survives-close.spec.js` | email pre-fill persists when modal is closed and re-opened via gate |
| `pb-x3-class-isolation.spec.js` | Wed grant does not unlock priority on Mon or Fri |
| `pb-x4-cancelled-no-priority.spec.js` | cancelled status on previous block does not unlock priority |
| `pb-x5-grant-remove-cycle.spec.js` | grant unlocks gate, remove locks it again |

## Booking Windows (BW) — 3 tests

| Spec file | Test |
|---|---|
| `bw-01-only-one-block-no-next-section.spec.js` | Wednesday card has Book Current Block button and no .next-blk-toggle |
| `bw-02-current-block-session-dates-listed.spec.js` | Thursday card renders one date pill per session in chronological order |
| `bw-06-upcoming-becomes-active-on-start-date.spec.js` | Monday active block renders as current; upcoming block stays in next-block panel |

## Admin Bookings (AB) — 31 tests

| Spec file | Test |
|---|---|
| `ab-02-all-bookings-tab.spec.js` | AB-02 — All Bookings tab shows 7-column header and fixture booking rows |
| `ab-03-view-booking-details.spec.js` | AB-03 — View button opens detail overlay with booking and customer info |
| `ab-04-confirm-reserved-booking.spec.js` | AB-04 — Confirm button updates reserved booking to confirmed |
| `ab-05-06-remove-from-block.spec.js` | AB-05/AB-06 — Remove from Block deletes booking + parq, customer survives |
| `ab-07-delete-customer.spec.js` | AB-07 — Del Customer removes customer, booking, and parq from DB |
| `ab-08-09-rfb-zero-sessions.spec.js` | AB-08 — 0 sessions, not paid: no refund flow, cancellation record saved |
| `ab-08-09-rfb-zero-sessions.spec.js` | AB-09 — 0 sessions, client paid: full £60 refund shown and saved |
| `ab-10-by-class-tab.spec.js` | AB-10 — By Class tab groups blocks by class with Edit and Delete buttons |
| `ab-11-12-rfb-sessions-attended.spec.js` | AB-11 — 3 sessions attended: refund = 3 remaining × £10 = £30 |
| `ab-11-12-rfb-sessions-attended.spec.js` | AB-12 — refund override: calculated £40 overridden to £25, saved correctly |
| `ab-13-14-15-cancellations-tab.spec.js` | AB-13 — cancellation record appears in Cancellations tab after removal |
| `ab-13-14-15-cancellations-tab.spec.js` | AB-14 — Mark Refunded button present for owed refunds, absent for zero refunds |
| `ab-13-14-15-cancellations-tab.spec.js` | AB-15 — Mark Refunded: button disappears, amount turns green, DB updated |
| `ab-16-cancellations-csv-export.spec.js` | AB-16 — Export CSV downloads file with correct dated filename |
| `ab-17-18-dashboard-buttons.spec.js` | AB-17 — booking row shows correct action buttons, no stale Cancel/Refund |
| `ab-17-18-dashboard-buttons.spec.js` | AB-18 — sign-in button resets correctly on second sign-in after sign-out |
| `ab-19-20-21-missing-parq-banner.spec.js` | AB-19 — banner hidden when all new-client bookings have PAR-Q rows |
| `ab-19-20-21-missing-parq-banner.spec.js` | AB-20 — banner appears with singular wording when one PAR-Q is missing |
| `ab-19-20-21-missing-parq-banner.spec.js` | AB-21 — banner shows plural count; clicking highlights affected rows |
| `ab-22-parq-date-format.spec.js` | AB-22 — Declaration section shows "D MMM YYYY" date, not raw ISO |
| `ab-23-returning-client-parq-view.spec.js` | AB-23 — returning client booking shows PAR-Q from previous booking with badge |
| `ab-24-rfb-midblock-joiner.spec.js` | AB-24 — mid-block joiner paid £40: refund = £40 not £60 |
| `ab-25-booking-history-page.spec.js` | AB-25a — past-block bookings appear on History (not All Bookings), view-only |
| `ab-25-booking-history-page.spec.js` | AB-25b — History search box filters rows |
| `ab-26-by-class-hides-past-blocks.spec.js` | AB-26a — ended blocks do not render; upcoming blocks do |
| `ab-26-by-class-hides-past-blocks.spec.js` | AB-26b — class with only ended blocks shows redirect empty state |
| `ab-27-by-class-stays-open.spec.js` | AB-27 — an opened class stays open when the dashboard reloads, and others stay closed |
| `ab-28-31-week-strip.spec.js` | AB-31 — starts folded with a summary line and opens when tapped |
| `ab-28-31-week-strip.spec.js` | AB-28 — each class sits on its weekday with the booked count of its block; empty days have no column |
| `ab-28-31-week-strip.spec.js` | AB-29 — a full class is marked FULL |
| `ab-28-31-week-strip.spec.js` | AB-30 — clicking a class opens it on the By class page |

## Admin Classes (AC) — 23 tests

| Spec file | Test |
|---|---|
| `ac-01-add-new-class.spec.js` | new class appears in Upcoming Classes table after creation |
| `ac-02-add-block-to-class.spec.js` | block appears in By Class tab and class becomes visible on schedule |
| `ac-03-block-start-day-mismatch.spec.js` | wrong-day start date shows red error and block is not saved |
| `ac-04-edit-block.spec.js` | updated price and capacity shown in By Class tab after save |
| `ac-05-delete-block.spec.js` | block removed from accordion and class hidden on schedule after deletion |
| `ac-06-edit-class-slot.spec.js` | updated venue and time shown on public booking page after save |
| `ac-07-delete-class.spec.js` | class deleted — toast shown, row gone, class absent from schedule |
| `ac-08-class-hidden-no-blocks.spec.js` | class absent from public schedule after its only block is deleted |
| `ac-09-add-class-anon-rejected.spec.js` | anon INSERT on classes is rejected by RLS |
| `ac-10-edit-class-anon-rejected.spec.js` | anon UPDATE on classes is rejected by RLS |
| `ac-11-add-block-anon-rejected.spec.js` | anon INSERT on blocks is rejected by RLS |
| `ac-12-warning-banner-shows-time.spec.js` | red and yellow banners both show class name including day and time |
| `ac-13-add-block-modal-subtitle.spec.js` | modal subtitle includes class name, day, and time when opened from advisory banner |
| `ac-14-prefill-from-advisory.spec.js` | yellow advisory Add Block button prefills start date with end_date + 7 days |
| `ac-15-red-banner-no-prefill.spec.js` | red banner Add Block opens modal with empty start date field |
| `ac-16-prevent-overlap.spec.js` | start date overlapping existing block shows overlap error and does not save |
| `ac-17-prevent-same-day-start.spec.js` | start date equal to existing block end_date shows same-day error |
| `ac-18-edit-block-overlap.spec.js` | editing a block to overlap another block shows overlap error |
| `ac-23-delete-class-with-bookings.spec.js` | deleting a class with bookings and PAR-Qs shows success toast and removes class |
| `ac-24-block-validation.spec.js` | AC-24a — negative price is rejected with validation error |
| `ac-24-block-validation.spec.js` | AC-24b — zero capacity is rejected with validation error |
| `ac-24-block-validation.spec.js` | AC-24c — zero weeks is rejected with validation error |
| `ac-25-class-time-picker-legacy-minutes.spec.js` | edit populates odd minutes and saving unchanged preserves the stored time |

## Admin Clients (ACL) — 2 tests

| Spec file | Test |
|---|---|
| `acl-01-clients-tab-lists-customers.spec.js` | Clients tab renders the customer table with all seeded fixture clients |
| `acl-02-priority-badges-display.spec.js` | overall Priority column shows Manual / Auto / Standard badges per client state |

## Schedule Display (SD) — 10 tests

| Spec file | Test |
|---|---|
| `sd-01-all-classes-load.spec.js` | grid renders one card per class with an active or upcoming block |
| `sd-02-filter-by-baildon.spec.js` | only Baildon classes shown and day filter buttons appear |
| `sd-03-filter-by-guiseley.spec.js` | only Guiseley classes shown |
| `sd-04-filter-by-day.spec.js` | Baildon + Monday shows only Baildon Monday classes |
| `sd-05-reset-all-classes.spec.js` | clicking All Classes after a filter restores full grid and hides day buttons |
| `sd-06-class-without-blocks-hidden.spec.js` | hiding a class's only visible block removes it from the grid |
| `sd-07-timetable-load-failure.spec.js` | failed load shows Try again, not "No classes available", and Try again recovers |
| `sd-07-timetable-load-failure.spec.js` | Try again while still offline keeps the error and the button |
| `sd-08-hidden-from-search.spec.js` | page head carries a robots noindex tag |
| `sd-09-website-links.spec.js` | logo, desktop menu and phone menu all use lg-pilates.co.uk |

## Settings & Export (SE) — 27 tests

| Spec file | Test |
|---|---|
| `se-01-save-bank-details.spec.js` | SE-01 — admin saves bank details and sees confirmation toast |
| `se-02-bank-details-payment-screen.spec.js` | SE-02 — bank details visible on payment step of booking modal |
| `se-03-bank-details-success-screen.spec.js` | SE-03 — bank details visible on success/confirmation screen |
| `se-04-export-classes-csv.spec.js` | SE-04 — Export Classes button downloads a classes CSV |
| `se-05-export-blocks-csv.spec.js` | SE-05 — Export Blocks button downloads a blocks CSV |
| `se-06-export-customers-csv.spec.js` | SE-06 — Export Customers button downloads a customers CSV |
| `se-07-export-bookings-csv.spec.js` | SE-07 — Export Bookings button downloads a bookings CSV |
| `se-08-export-everything.spec.js` | SE-08 — Export Everything downloads a full backup CSV with all 5 table sections |
| `se-09-csv-formula-injection.spec.js` | SE-09 — formula injection character is escaped with apostrophe in exported CSV |
| `se-10-notification-email-loads.spec.js` | SE-10 — notification email field is populated on dashboard load |
| `se-11-notification-email-saves.spec.js` | SE-11 — admin saves notification email and value persists to DB |
| `se-11-notification-email-saves.spec.js` | SE-11b — a mistyped notification email is refused and the old one kept (#132) |
| `se-12-booking-reserved-email.spec.js` | Edge Function called with correct recipient, subject, and isTest flag |
| `se-13-booking-confirmed-email.spec.js` | Edge Function called with typed confirmed_booking payload on confirm |
| `se-14-admin-alert-email.spec.js` | Admin alert email sent on new-client reserve — correct payload and PAR-Q flag |
| `se-14-admin-alert-email.spec.js` | Admin alert email sent on returning-client reserve — no PAR-Q flag |
| `se-15-cancellation-emails.spec.js` | no email fires when a client is removed via RFB modal with sessions attended |
| `se-16-refund-emails.spec.js` | both refund emails fire when Louise marks a cancellation as refunded |
| `se-17-block-email.spec.js` | Email this block sends one email per client plus an admin confirmation copy |
| `se-18-payment-mode-card-visible.spec.js` | SE-18: payment mode card is visible on Settings page |
| `se-19-payment-mode-toggle-persists.spec.js` | SE-19: toggling payment mode to Stripe and back persists correctly |
| `se-20-stripe-pk-saves-reloads.spec.js` | SE-20: Stripe publishable key saves and reloads correctly |
| `se-21-failed-save-error-toast.spec.js` | SE-21 — signed-out save is rejected and shows an error toast |
| `se-22-test-mode-skips-resend.spec.js` | isTest send returns the no-send sentinel id and still echoes the template |
| `se-23-reply-to.spec.js` | valid address used, missing or malformed ignored |
| `se-23-reply-to.spec.js` | deployed send-email replies to the Settings notification email |
| `se-23-reply-to.spec.js` | no email template points customers at bookings@ |

## Edge Cases (EC) — 15 tests

| Spec file | Test |
|---|---|
| `ec-01-full-class-booking-prevented.spec.js` | a block with booked = cap shows Full badge and disabled book button |
| `ec-03-invalid-email-format.spec.js` | entering an invalid email shows a validation toast and the modal stays on Step 1 |
| `ec-04-block-wrong-day-rejected.spec.js` | picking a Friday date for a Wednesday class shows error and creates no block row |
| `ec-05-page-no-active-classes.spec.js` | hiding every active/upcoming block produces the "No classes available" empty state |
| `ec-06-long-text-in-booking-form.spec.js` | 100-char first name is capped at 50 chars by the input, booking completes, admin row renders |
| `ec-07-overbooking-race-condition.spec.js` | Reserve click after block fills during booking shows CLASS_FULL toast and creates no booking |
| `ec-08-duplicate-booking-server-side.spec.js` | book_if_available raises ALREADY_BOOKED for second attempt on same block |
| `ec-09-reserve-button-disabled-during-submission.spec.js` | Reserve button disables (text unchanged) after click |
| `ec-10-capacity-bar-resets-after-bulk-delete.spec.js` | bulk-delete then resync brings cap-txt to "0 of cap spots taken" |
| `ec-11-capacity-bar-updates-after-app-booking.spec.js` | booking via app increments capacity bar by 1 after reload |
| `ec-12-db-unique-index-rejects-duplicate.spec.js` | direct INSERT of duplicate (customer, block) fails with unique-violation |
| `ec-13-rpc-returns-already-booked.spec.js` | RPC returns ALREADY_BOOKED for a customer/block pair with existing booking |
| `ec-14-not-null-constraints.spec.js` | customers.email NOT NULL: INSERT without email fails with 23502 |
| `ec-14-not-null-constraints.spec.js` | classes.name NOT NULL: INSERT without name fails with 23502 |
| `ec-14-not-null-constraints.spec.js` | blocks.class_id NOT NULL: INSERT with NULL class_id fails with 23502 |

## Block Warnings (BLW) — 10 tests

| Spec file | Test |
|---|---|
| `blw-01-red-alert-no-block.spec.js` | red banner appears when all blocks for a class are hidden |
| `blw-02-yellow-advisory-no-next-block.spec.js` | yellow banner appears when class has active block but no upcoming block |
| `blw-03-both-banners.spec.js` | red and yellow banners both render when both conditions are present |
| `blw-04-add-block-button-opens-modal.spec.js` | Add Block button in red banner opens modal for the correct class |
| `blw-05-banner-disappears-after-add.spec.js` | banner row disappears after successfully adding a block |
| `blw-06-no-banners-all-covered.spec.js` | no warning banners shown when all classes have two or more visible blocks |
| `blw-07-yellow-advisory-prefills-date.spec.js` | Add Block in advisory banner prefills date = active block end + 7 days |
| `blw-08-class-name-and-time-in-row.spec.js` | warning row shows class name, day, time and venue for the affected class |
| `blw-09-pending-refund-warning.spec.js` | orange warning banner appears when a cancellation is awaiting a refund decision |
| `blw-09-pending-refund-warning.spec.js` | orange warning disappears after cancellation is marked as refunded |

## Security (SEC) — 39 tests

| Spec file | Test |
|---|---|
| `sec-01-send-email-relay-closed.spec.js` | anon key cannot send a raw arbitrary-recipient/HTML email |
| `sec-01-send-email-relay-closed.spec.js` | missing Authorization header is rejected on the raw path |
| `sec-01-send-email-relay-closed.spec.js` | public type path is reachable with the anon key but is bound to a real booking |
| `sec-02-anon-settings-read.spec.js` | SEC-02 — anon can SELECT settings rows directly |
| `sec-02-anon-settings-read.spec.js` | SEC-02 — bank details render on payment screen for anon user |
| `sec-03-checkout-price-tampering.spec.js` | a forged 1p amount_pence is ignored — pending row gets the real server-computed price |
| `sec-03-checkout-price-tampering.spec.js` | a block_id that does not belong to the given class_id is rejected |
| `sec-06-admin-dashboard-tour.spec.js` | SEC-06 — admin can sign in and reach the dashboard |
| `sec-06-admin-dashboard-tour.spec.js` | SEC-06 — all 4 dashboard tabs render their panels |
| `sec-06-admin-dashboard-tour.spec.js` | SEC-06 — below-tab sections (Upcoming Classes, Settings, Backup & Export) render |
| `sec-07-anon-grant-matrix.spec.js` | SEC-07 — anon grant matrix matches the documented spec |
| `sec-08-email-name-escaping.spec.js` | confirmed_booking escapes the client name |
| `sec-08-email-name-escaping.spec.js` | card_payment_alert escapes the client name |
| `sec-08-email-name-escaping.spec.js` | index.html sanitise() escapes angle brackets and quotes |
| `sec-08-email-name-escaping.spec.js` | index.html buildRefundClientEmailHtml escapes firstName |
| `sec-08-email-name-escaping.spec.js` | index.html buildBlockEmailHtml escapes firstName |
| `sec-09-book-rpc-price-tampering.spec.js` | a forged 1p amount_due is ignored — booking row gets the server-computed price |
| `sec-09-book-rpc-price-tampering.spec.js` | a forged class_id is rejected with CLASS_MISMATCH and no booking is created |
| `sec-10-send-email-one-shot.spec.js` | reserved_confirmation: first call sends, second call is refused with 429 |
| `sec-10-send-email-one-shot.spec.js` | new_booking_alert: first call sends, second call is refused with 429 |
| `sec-10-send-email-one-shot.spec.js` | a concurrent burst yields exactly one accepted send |
| `sec-11-admin-users-gate.spec.js` | SEC-11 — non-admin authenticated user gets zero rows / rejected writes |
| `sec-12-upsert-customer-name-locked.spec.js` | name is locked, phone + type are refreshed on an existing email |
| `sec-12-upsert-customer-name-locked.spec.js` | a new email creates a fresh customer row (identity-key behaviour unchanged) |
| `sec-13-settings-admin-email-hidden.spec.js` | anon SELECT on settings excludes admin_email but keeps the public keys |
| `sec-13-settings-admin-email-hidden.spec.js` | an authenticated admin CAN read admin_email |
| `sec-14-case-insensitive-email.spec.js` | lookup_customer matches a mixed-case query against a lower-case row |
| `sec-14-case-insensitive-email.spec.js` | upsert_customer with a mixed-case email matches the existing row (no duplicate) |
| `sec-14-case-insensitive-email.spec.js` | check_priority_access grants a mixed-case email its manual priority |
| `sec-15-lookup-rate-limit.spec.js` | returns the customer id for a known email, empty array for an unknown one |
| `sec-15-lookup-rate-limit.spec.js` | same IP is throttled after the limit; isTest bypasses it |
| `sec-16-waitlist-join-rate-limit.spec.js` | SEC-16a — anon can no longer call join_waitlist directly |
| `sec-16-waitlist-join-rate-limit.spec.js` | SEC-16b — the function stores a request (no token back) and passes WL_* refusals through |
| `sec-16-waitlist-join-rate-limit.spec.js` | SEC-16f — the practice copy (test project) gets the confirmation token back |
| `sec-16-waitlist-join-rate-limit.spec.js` | SEC-16c — same IP is throttled after the limit; isTest bypasses it |
| `sec-16-waitlist-join-rate-limit.spec.js` | SEC-16d — a caller-supplied X-Forwarded-For does not buy a fresh budget |
| `sec-16-waitlist-join-rate-limit.spec.js` | SEC-16e — the function applies the browser field rules itself |
| `sec-17-functions-use-admin-users.spec.js` | SEC-17a — a logged-in non-admin is refused by both functions |
| `sec-17-functions-use-admin-users.spec.js` | SEC-17b — adding the login to admin_users is enough for both functions |

## Stripe (ST) — 32 tests

| Spec file | Test |
|---|---|
| `st-01-stripe-toggle-visible.spec.js` | ST-01: payment mode toggle is visible in admin Settings |
| `st-02-save-bank-transfer.spec.js` | ST-02: save payment mode as bank transfer persists correctly |
| `st-03-save-stripe-mode.spec.js` | ST-03: save payment mode as Stripe with publishable key persists correctly |
| `st-04-pk-field-hidden-bank-transfer.spec.js` | ST-04: Stripe publishable key field hidden when bank transfer is selected |
| `st-05-pk-field-shown-stripe.spec.js` | ST-05: Stripe publishable key field shown when Stripe mode is selected |
| `st-06-invalid-pk-rejected.spec.js` | ST-06: invalid Stripe publishable key is rejected on save |
| `st-07-step4-bank-transfer-mode.spec.js` | bank transfer section visible, Stripe section hidden, Reserve button shown |
| `st-08-step4-stripe-mode.spec.js` | Stripe section visible, bank transfer section hidden, Proceed to Payment button shown |
| `st-16-stripe-badge-topbar.spec.js` | ST-16: STRIPE MODE badge visible in topbar when Stripe mode is active |
| `st-17-stripe-checkout-creates-pending-row.spec.js` | Proceed to Payment creates a pending_bookings row and redirects to Stripe, with no bookings row added |
| `st-18-stripe-cancel-redirect-preserves-pending.spec.js` | shows cancellation toast and leaves the pending_bookings row untouched |
| `st-19-webhook-success-confirms-booking.spec.js` | booking is confirmed with stripe_payment_intent_id and stripe_checkout_session_id populated |
| `st-20-webhook-success-saves-parq.spec.js` | parq row is created with correct field mapping and all 12 question answers |
| `st-21-client-confirmation-email-template.spec.js` | confirmed_booking builds the confirmed template from the booking id |
| `st-22-admin-alert-email-template.spec.js` | subject mentions card payment and includes the client name |
| `st-22-admin-alert-email-template.spec.js` | new client: body shows the card-payment wording and a PAR-Q warning box |
| `st-22-admin-alert-email-template.spec.js` | returning client: card-payment wording, no PAR-Q warning box |
| `st-23-webhook-class-full-retains-pending.spec.js` | returns booking_failed_after_payment, pending row retained, no bookings row created |
| `st-24-webhook-already-booked-retains-pending.spec.js` | returns booking_failed_after_payment, pending row retained, existing booking untouched |
| `st-25-webhook-invalid-signature-rejected.spec.js` | missing stripe-signature header returns 400 and leaves pending row untouched |
| `st-25-webhook-invalid-signature-rejected.spec.js` | incorrect signature returns 400 and leaves pending row untouched |
| `st-26-webhook-duplicate-delivery.spec.js` | second delivery returns 200 with no booking_id, no duplicate booking created |
| `st-27-webhook-stale-timestamp-rejected.spec.js` | timestamp older than the 5-minute tolerance returns 400 and leaves pending row untouched |
| `st-27-webhook-stale-timestamp-rejected.spec.js` | fresh timestamp on the same payload is accepted (proves only stale events are rejected) |
| `st-28-post-payment-outcome-screen.spec.js` | RPC returns true for a confirmed booking on the session, false otherwise |
| `st-28-post-payment-outcome-screen.spec.js` | confirmed booking → green confirmed screen (not the failure screen) |
| `st-28-post-payment-outcome-screen.spec.js` | no booking for the session → amber "could not secure your place" screen |
| `st-29-webhook-failure-client-email-nonfatal.spec.js` | CLASS_FULL after payment still returns booking_failed_after_payment, pending retained, no booking |
| `st-30-email-dates-over-new-year.spec.js` | emailed in December: January sessions are next year and not past |
| `st-30-email-dates-over-new-year.spec.js` | emailed in January: December sessions are last year and past |
| `st-31-test-mode-survives-stripe-return.spec.js` | success and cancel return links keep env=test |
| `st-31-test-mode-survives-stripe-return.spec.js` | following each return link lands in test mode |

## Refund Sync (RF) — 9 tests

| Spec file | Test |
|---|---|
| `rf-01-cancellation-preserves-stripe-intent.spec.js` | RF-01a — card booking: stripe_payment_intent_id preserved on cancellation |
| `rf-01-cancellation-preserves-stripe-intent.spec.js` | RF-01b — bank-transfer booking: cancellation intent is NULL |
| `rf-02-03-04-mark-refunded-stripe.spec.js` | RF-02a — card cancellation issues a real Stripe refund for the full amount |
| `rf-02-03-04-mark-refunded-stripe.spec.js` | RF-02b — refund equals the stored overridden amount, not the full price |
| `rf-02-03-04-mark-refunded-stripe.spec.js` | RF-03 — bank-transfer cancellation keeps the manual flow (no Stripe call) |
| `rf-02-03-04-mark-refunded-stripe.spec.js` | RF-04 — Stripe failure leaves the row unrefunded and surfaces an error |
| `rf-05-webhook-refund-sync.spec.js` | RF-05a — matching cancellation and booking both sync on charge.refunded |
| `rf-05-webhook-refund-sync.spec.js` | RF-05b — resending the same event after sync is idempotent |
| `rf-05-webhook-refund-sync.spec.js` | RF-05c — no matching cancellation is a safe no-op |

## Catch-Up Swaps (CU) — 18 tests

| Spec file | Test |
|---|---|
| `cu-01-catchup-swaps.spec.js` | CU-01 — Catch-up swaps nav item is present and page loads with info text |
| `cu-01-catchup-swaps.spec.js` | CU-02 — Record a catch-up swap via UI and it appears in the list |
| `cu-01-catchup-swaps.spec.js` | CU-03 — record_catch_up_swap RPC rejects a swap at capacity; anon cannot call it |
| `cu-01-catchup-swaps.spec.js` | CU-04 — 3rd swap on a source block warns, offers Cancel/Save Anyway, and the DB still gates without the override flag |
| `cu-01-catchup-swaps.spec.js` | CU-05 — Delete a catch-up swap removes it from the list |
| `cu-01-catchup-swaps.spec.js` | CU-06 — Catch-up visitor appears in By Class accordion for the target block |
| `cu-01-catchup-swaps.spec.js` | CU-07 — Over-capacity warning appears in the top dashboard banner when a swap pushes attendance above cap |
| `cu-01-catchup-swaps.spec.js` | CU-08 — Class and week pickers show spaces left, mark full options FULL and disable them |
| `cu-01-catchup-swaps.spec.js` | CU-09 — Two saves into the last space: first succeeds, second is rejected by the DB |
| `cu-01-catchup-swaps.spec.js` | CU-10 — Modal uses plain labels and auto-selects the usual class for a single-block customer |
| `cu-01-catchup-swaps.spec.js` | CU-16 — opened before client names load, the list waits and shows the real name |
| `cu-01-catchup-swaps.spec.js` | CU-17 — Record swap opened before the bookings load waits and lists clients |
| `cu-01-catchup-swaps.spec.js` | CU-18 — Record swap does not pop up after moving to another page |
| `cu-11-catchup-respects-holds.spec.js` | CU-11 — the DB refuses a catch-up into a held seat, and allows it once the hold is released |
| `cu-11-catchup-respects-holds.spec.js` | CU-12 — the class picker shows a held seat as FULL |
| `cu-11-catchup-respects-holds.spec.js` | CU-14 — the week picker counts held seats alongside that week's catch-ups |
| `cu-11-catchup-respects-holds.spec.js` | CU-15 — a save that races a new hold is refused with the CU_HELD message |
| `cu-11-catchup-respects-holds.spec.js` | CU-13 — a hold offered onto a date a catch-up already occupies triggers the over-capacity warning |

## Pricing / Prorata (PR) — 4 tests

| Spec file | Test |
|---|---|
| `pr-01-prorata-year-boundary.spec.js` | mid-block in January → prorated for the 2 remaining sessions, not full price |
| `pr-01-prorata-year-boundary.spec.js` | one session left in January → charge for exactly that session |
| `pr-01-prorata-year-boundary.spec.js` | before the block starts → full price, not prorated |
| `pr-01-prorata-year-boundary.spec.js` | after the block ends → zero remaining, full price fallback (never negative) |

## Reports (RP) — 8 tests

| Spec file | Test |
|---|---|
| `rp-01-revenue-mtd.spec.js` | RP-01 — a confirmed booking this month makes Revenue MTD greater than £0 |
| `rp-02-reports-before-data.spec.js` | RP-02 — Revenue MTD appears once the bookings arrive, without reopening Reports |
| `rp-03-06-dashboard-load-failure.spec.js` | RP-03 — Reports shows an error, not £0, when the dashboard load fails |
| `rp-03-06-dashboard-load-failure.spec.js` | RP-04 — Catch-ups shows an error and Record swap does not open its form |
| `rp-03-06-dashboard-load-failure.spec.js` | RP-05 — Waiting lists shows an error when the dashboard load fails |
| `rp-03-06-dashboard-load-failure.spec.js` | RP-06 — an older dashboard load finishing late does not overwrite a newer one |
| `rp-07-08-dashboard-try-again.spec.js` | RP-07 — Try again on All bookings reloads the bookings |
| `rp-07-08-dashboard-try-again.spec.js` | RP-08 — Try again on Waiting lists reloads that page |

## Mobile Dashboard (MB) — 21 tests

| Spec file | Test |
|---|---|
| `mb-01-mobile-bottom-nav.spec.js` | MB-01 — bottom nav visible and fully on screen, banner collapsed and expanded |
| `mb-02-warnings-collapse.spec.js` | MB-02 — banner starts collapsed, content stays reachable, tap expands it |
| `mb-03-no-horizontal-overflow.spec.js` | MB-03 — every page fits the viewport width |
| `mb-04-expandable-rows.spec.js` | MB-04a — detail cells hide until the row is tapped |
| `mb-04-expandable-rows.spec.js` | MB-04b — tapping an action button does not collapse the row |
| `mb-04-expandable-rows.spec.js` | MB-04c — search still filters while rows are collapsed |
| `mb-05-more-sheet.spec.js` | MB-05a — More lists every dashboard page and navigating closes the sheet |
| `mb-05-more-sheet.spec.js` | MB-05b — the four direct slots switch pages and take the highlight |
| `mb-05-more-sheet.spec.js` | MB-05c — scrim tap and Escape close the sheet |
| `mb-06-byclass-and-clients.spec.js` | MB-06a — block card, its bookings and its footer buttons are all reachable |
| `mb-06-byclass-and-clients.spec.js` | MB-06b — expanding a client reveals the per-class priority panel in one tap |
| `mb-07-desktop-unchanged.spec.js` | MB-07a — desktop chrome: sidebar in, mobile nav and More sheet out |
| `mb-07-desktop-unchanged.spec.js` | MB-07b — tables render as real tables, mobile-only markup hidden |
| `mb-07-desktop-unchanged.spec.js` | MB-07c — Classes dots and By Class eyebrow labels are hidden on desktop |
| `mb-08-desktop-warnings-bar.spec.js` | MB-08 — closed on arrival, opens without a cap, stays open across pages, closes again |
| `mb-08-safe-area-insets.spec.js` | MB-08a — viewport-fit=cover is set, without which every inset reports 0 |
| `mb-08-safe-area-insets.spec.js` | MB-08b — with no inset, padding is unchanged from the pre-inset values |
| `mb-08-safe-area-insets.spec.js` | MB-08c — a forced inset grows the bottom nav and keeps its labels on screen |
| `mb-08-safe-area-insets.spec.js` | MB-08d — the TEST MODE banner owns the top inset, so nav does not double it |
| `mb-09-class-status-dots.spec.js` | MB-09a — green tracks the active block, orange tracks the upcoming block |
| `mb-09-class-status-dots.spec.js` | MB-09b — the dot colours match the badges the row expands to reveal |

## Waiting List (WL) — 31 tests

| Spec file | Test |
|---|---|
| `wl-01-waitlist-public.spec.js` | WL-01 — a full block offers the waiting list, a block with spaces does not |
| `wl-01-waitlist-public.spec.js` | WL-02 — joining asks for email confirmation; the link writes the row and shows the position |
| `wl-01-waitlist-public.spec.js` | WL-03 — joining twice with the same email is refused in plain English |
| `wl-01-waitlist-public.spec.js` | WL-04 — a freed seat stays hidden from the public while anyone is waiting |
| `wl-01-waitlist-public.spec.js` | WL-05 — a valid offer link prefills the booking form and locks the email |
| `wl-01-waitlist-public.spec.js` | WL-06 — a junk offer link says so and leaves the page usable |
| `wl-01-waitlist-public.spec.js` | WL-07 — the offer token books past a full block and consumes the hold |
| `wl-01-waitlist-public.spec.js` | WL-13 — a live offer survives closing the box and refreshing |
| `wl-01-waitlist-public.spec.js` | WL-15 — a throttled join shows "too many attempts" in plain English |
| `wl-08-waitlist-admin.spec.js` | WL-08 — queues are grouped by block, in join order, with live counts |
| `wl-08-waitlist-admin.spec.js` | WL-09 — Offer space mints a hold, and the DB refuses a second one |
| `wl-08-waitlist-admin.spec.js` | WL-10 — Release hold returns them to the queue and kills the token |
| `wl-08-waitlist-admin.spec.js` | WL-14 — Copy link puts the live booking link on the clipboard |
| `wl-08-waitlist-admin.spec.js` | WL-11 — Remove deletes the entry and drops the block wait count |
| `wl-08-waitlist-admin.spec.js` | WL-12 — entries on an ended block are counted but not listed |
| `wl-08-waitlist-admin.spec.js` | WL-20 — the "No free seat" note is visible on a phone without opening a card |
| `wl-08-waitlist-admin.spec.js` | WL-21 — a catch-up that already fills a week shows a clash note |
| `wl-08-waitlist-admin.spec.js` | WL-22 — Offer space with a clash: Cancel holds nothing, Offer anyway holds |
| `wl-08-waitlist-admin.spec.js` | WL-31 — opened before client names load, the clash note waits and shows the real name |
| `wl-16-waitlist-guards.spec.js` | WL-16 — an offer link used by a different customer is refused, and the hold survives |
| `wl-16-waitlist-guards.spec.js` | WL-17 — the join alert to Louise is sent once per waitlist entry |
| `wl-16-waitlist-guards.spec.js` | WL-18 — the offer email is sent once per offer; release + re-offer allows a fresh one |
| `wl-19-practice-full-class.spec.js` | WL-19 — practice full class card offers Join Waiting List |
| `wl-23-waitlist-email-confirm.spec.js` | WL-23 — a request is invisible until confirmed, and the public cannot reach requests |
| `wl-23-waitlist-email-confirm.spec.js` | WL-24 — clicking the link twice is harmless |
| `wl-23-waitlist-email-confirm.spec.js` | WL-25 — an expired link says so and queues nothing |
| `wl-23-waitlist-email-confirm.spec.js` | WL-26 — a seat freed meanwhile points them at booking instead |
| `wl-23-waitlist-email-confirm.spec.js` | WL-27 — a list that filled meanwhile is refused in plain English |
| `wl-23-waitlist-email-confirm.spec.js` | WL-28 — resends reuse the same link, keep the first details and stop after three |
| `wl-23-waitlist-email-confirm.spec.js` | WL-29 — confirming never rewrites an existing customer |
| `wl-23-waitlist-email-confirm.spec.js` | WL-30 — the practice copy shows a confirmation-link button instead of an email |

## Data Protection (DP) — 23 tests

| Spec file | Test |
|---|---|
| `dp-01-no-consent-box.spec.js` | medical step has no consent box or privacy link, and the declaration alone continues |
| `dp-02-new-client-consent-recorded.spec.js` | booking and health form carry version records with server timestamps |
| `dp-03-returning-client-terms-recorded.spec.js` | returning client skips the health form and the booking records the terms version |
| `dp-04-versioned-text-matches-db.spec.js` | T&Cs and declaration text each equal their terms_versions row |
| `dp-05-terms-version-validation.spec.js` | unknown versions are rejected; a missing version is still accepted |
| `dp-06-stripe-path-consent.spec.js` | checkout rejects an unknown terms version before Stripe |
| `dp-06-stripe-path-consent.spec.js` | checkout stores the terms record and stamps consent time server-side |
| `dp-06-stripe-path-consent.spec.js` | checkout without a consent version stamps no consent time |
| `dp-06-stripe-path-consent.spec.js` | webhook copies terms onto the booking and consent onto the parq row |
| `dp-07-anonymise-stale-parq.spec.js` | a form older than the retention period is cleared and logged; the rest survives |
| `dp-08-active-customers-protected.spec.js` | a booking on a block ending inside the window protects them |
| `dp-08-active-customers-protected.spec.js` | being on a waiting list protects them |
| `dp-08-active-customers-protected.spec.js` | a card payment in progress protects them |
| `dp-08-active-customers-protected.spec.js` | a health form submitted inside the window protects them |
| `dp-09-retention-setting-guards.spec.js` | missing, junk or too-small settings do nothing; 12 clears |
| `dp-10-cleared-client-asked-again.spec.js` | returning client with a cleared form lands on the Medical step |
| `dp-11-admin-view-cleared-parq.spec.js` | cleared form shows the retention note, no answers, and the terms row |
| `dp-12-admin-export-customer.spec.js` | download contains the client's records and is logged |
| `dp-13-admin-delete-health-form.spec.js` | clears only the chosen client's form and keeps their booking |
| `dp-14-delete-customer-cleans-extras.spec.js` | waiting-list requests and expired card attempts go; live checkout and cancellation stay |
| `dp-15-grants-and-cron.spec.js` | anon is locked out of the new tables and RPCs |
| `dp-15-grants-and-cron.spec.js` | a signed-in non-admin is rejected by every admin RPC |
| `dp-15-grants-and-cron.spec.js` | the nightly clear-down job is scheduled |

## Error Alerts (ER) — 5 tests

| Spec file | Test |
|---|---|
| `er-01-05-error-alerts.spec.js` | ER-01: test mode never loads Sentry or sends a report |
| `er-01-05-error-alerts.spec.js` | ER-02: reporting is on for the live site only |
| `er-01-05-error-alerts.spec.js` | ER-03: personal details are scrubbed before sending |
| `er-01-05-error-alerts.spec.js` | ER-04: caught errors queue until Sentry loads, then report once each |
| `er-01-05-error-alerts.spec.js` | ER-05: the pinned Sentry SDK still matches its integrity hash |

---

## Fixture roles (the seeded test data)

Every test runs against pre-seeded blocks across 4 classes. Roles are stable,
block IDs are not — tests look up blocks by role, never by hardcoded ID
(`getBlockByRole(role)` in `helpers/fixture-lookup.js`).

| Role | Class | State | Purpose |
|---|---|---|---|
| `mon-past` | Mon Mixed Ability | Completed | Historical record; priority-source for returning customers |
| `mon-current` | Mon Mixed Ability | Active (mid-run) | Bookable current block; new-client happy paths |
| `mon-upcoming` | Mon Mixed Ability | Upcoming (~13 days out) | Priority-window testing |
| `mon-full` | Mon Mixed Ability | Upcoming, cap=2, fully booked | Capacity-limit testing |
| `wed-past` | Wed Beginner | Completed | Priority-source for Wed customers |
| `wed-upcoming` | Wed Beginner | Upcoming (~8 days out) | Priority-window + manual priority grant |
| `thu-current` | Thu Mixed Ability | Active (mid-run) | Anchor for the Thursday card so a nextBlk panel renders |
| `thu-locked` | Thu Mixed Ability | Upcoming (~30 days out) | Locked-window UI testing (PB-01) |
| `fri-old-past` | Fri Intermediate | Completed (older) | Historical record |
| `fri-recent-past` | Fri Intermediate | Just completed | Priority-source for Fri customers |
| `fri-upcoming` | Fri Intermediate | Upcoming (~3 days out) | Standard-window testing |

**Seeded customers:**
- `returning-one@test.example` — confirmed on Mon past, Mon current, Wed past; manual priority on Wed class
- `returning-two@test.example` — confirmed on Mon past, Fri recent past, Mon full
- `admin-dummy@test.example` — confirmed on Mon full (to fill cap-2)
