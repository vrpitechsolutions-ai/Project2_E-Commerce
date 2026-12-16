// Input rules: email / Indian mobile number, and the password policy.
import validator from 'validator';

export const STAFF_ROLES = new Set(['support_agent', 'admin', 'super_admin']);

/** A validation problem with a message that is safe to show to the user. */
export class ValueError extends Error {}

const COMMON_PASSWORDS = new Set([
  'password', 'password1', 'password123', '12345678', '123456789', 'qwerty123',
  'iloveyou', 'admin123', 'welcome1', 'letmein123', 'abc12345',
]);

/** Returns ['email', 'name@x.com'] or ['phone', '+919876543210']. Throws ValueError. */
export function parseIdentifier(raw) {
  const value = String(raw ?? '').trim();
  if (!value) throw new ValueError('Enter your email address or mobile number');

  if (value.includes('@')) {
    if (value.length > 254 || !validator.isEmail(value)) throw new ValueError('Enter a valid email address');
    return ['email', value.toLowerCase()];
  }

  let digits = value.replace(/[\s\-()]/g, '');
  if (digits.startsWith('+91')) digits = digits.slice(3);
  else if (digits.startsWith('91') && digits.length === 12) digits = digits.slice(2);
  else if (digits.startsWith('0') && digits.length === 11) digits = digits.slice(1);
  if (/^[6-9]\d{9}$/.test(digits)) return ['phone', `+91${digits}`];
  throw new ValueError('Enter a valid email address or 10-digit mobile number');
}

/** Email only (used by forgot password). Throws ValueError with a friendly message. */
export function parseEmail(raw) {
  let kind;
  let value;
  try {
    [kind, value] = parseIdentifier(raw);
  } catch {
    throw new ValueError('Enter a valid email address');
  }
  if (kind !== 'email') throw new ValueError('Enter the email address registered with your account');
  return value;
}

/** For logs: never write full emails / numbers into the audit log. */
export function maskIdentifier(kind, value) {
  if (kind === 'email') {
    const [name, domain = ''] = value.split('@');
    return `${name.slice(0, 2)}***@${domain}`;
  }
  return `${value.slice(0, 3)}*****${value.slice(-2)}`;
}

/** Returns a list of problems. Empty list = password is acceptable. */
export function checkPasswordPolicy(password, { email = null, phone = null } = {}) {
  const problems = [];
  if (password.length < 8) problems.push('Use at least 8 characters');
  if (password.length > 128) problems.push('Use at most 128 characters');
  if (!/[a-z]/.test(password)) problems.push('Add a lowercase letter');
  if (!/[A-Z]/.test(password)) problems.push('Add an uppercase letter');
  if (!/\d/.test(password)) problems.push('Add a number');
  if (!/[^A-Za-z0-9]/.test(password)) problems.push('Add a special character such as ! @ # $');
  const lowered = password.toLowerCase();
  if (COMMON_PASSWORDS.has(lowered)) problems.push('This password is too common');
  if (email) {
    const local = email.split('@')[0].toLowerCase();
    if (local.length >= 4 && lowered.includes(local)) problems.push('Do not use your email name inside the password');
  }
  if (phone && password.includes(phone.slice(-10))) problems.push('Do not use your mobile number inside the password');
  return problems;
}
