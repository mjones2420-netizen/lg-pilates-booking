// reply-to.mjs — where replies to our emails go (#132).
//
// Emails are sent from bookings@lg-pilates.co.uk, but nobody reads that inbox.
// Replies go to the dashboard's "Notification email" (settings.admin_email)
// instead. It is a personal address and this repo is public, so it is never
// written here.
//
// Missing or malformed: return null and the email goes out with no reply-to.
// Resend rejects the whole send if reply_to is invalid, so a typo in
// Settings must never stop a booking email.
//
// Plain JS (not TS) so the Playwright suite can import it directly (se-23).

/**
 * @param {string | undefined | null} raw  the Notification email from Settings
 * @returns {string | null}
 */
export function resolveReplyTo(raw) {
  const email = String(raw ?? '').trim();
  // Deliberately strict: plain ASCII, no leading/trailing/doubled dots, so a
  // mistyped or badly pasted address is caught here rather than by Resend.
  const local = /^[A-Za-z0-9_%+-]+(\.[A-Za-z0-9_%+-]+)*$/;
  const domain = /^([A-Za-z0-9]([A-Za-z0-9-]*[A-Za-z0-9])?\.)+[A-Za-z]{2,}$/;
  const parts = email.split('@');
  return parts.length === 2 && local.test(parts[0]) && domain.test(parts[1]) ? email : null;
}
