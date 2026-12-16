// Sending emails.
// Development: if SMTP_HOST is empty, the email is printed in the terminal.
// Real emails: fill the SMTP_* values in .env (see README for the Gmail steps).
import nodemailer from 'nodemailer';
import { config } from './config.js';

const escapeHtml = (s) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

async function sendEmail(to, subject, text, html) {
  const { smtp } = config;
  if (!smtp.host) {
    console.warn(`[DEV EMAIL] to=${to} | ${subject} | ${text}`);
    return;
  }
  const transport = nodemailer.createTransport({
    host: smtp.host,
    port: smtp.port,
    secure: smtp.port === 465,
    requireTLS: smtp.port !== 465,
    auth: smtp.user ? { user: smtp.user, pass: smtp.password } : undefined,
  });
  await transport.sendMail({ from: smtp.from, to, subject, text, html });
}

// Routes call these through this object, so tests can replace them.
export const notify = {
  /** Errors are logged and never shown to the user (that would reveal whether the account exists). */
  async sendResetLink(to, link) {
    const minutes = config.resetTokenMinutes;
    const text =
      'We received a request to reset your Aureus password.\n\n' +
      `Open this link to choose a new password (valid for ${minutes} minutes, works once):\n${link}\n\n` +
      'If you did not ask for this, you can ignore this email. Your password will not change.';
    const safe = escapeHtml(link);
    const html = `
<div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;color:#0b1b3a">
  <h2 style="margin-bottom:4px">Reset your password</h2>
  <p>We received a request to reset your Aureus password.</p>
  <p style="margin:24px 0">
    <a href="${safe}" style="background:#d9b45b;color:#0b1b3a;padding:12px 22px;border-radius:8px;
       text-decoration:none;font-weight:bold">Choose a new password</a>
  </p>
  <p style="font-size:13px">This link works once and expires in ${minutes} minutes.<br>
  If the button does not work, copy this address into your browser:<br>
  <span style="word-break:break-all">${safe}</span></p>
  <p style="font-size:13px;color:#555">If you did not ask for this, ignore this email. Your password will not change.</p>
</div>`;
    try {
      await sendEmail(to, 'Reset your Aureus password', text, html);
    } catch (err) {
      console.error(`Could not send reset email to ${to}:`, err.message);
    }
  },

  async sendPasswordChanged(to) {
    const text =
      'Your Aureus password was just changed and every device was signed out.\n' +
      'If this was not you, contact your concierge immediately.';
    try {
      await sendEmail(to, 'Your Aureus password was changed', text);
    } catch (err) {
      console.error(`Could not send notice to ${to}:`, err.message);
    }
  },
};
