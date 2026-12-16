// Passwords, tokens and secrets. Nothing secret is ever stored in plain text.
import { createHash, randomBytes } from 'node:crypto';
import { hash as argonHash, verify as argonVerify } from '@node-rs/argon2';
import jwt from 'jsonwebtoken';
import { config } from './config.js';

// Argon2id with the same settings as the Python version, so hashes from either version work in both.
const ARGON = { memoryCost: 65536, timeCost: 3, parallelism: 4 };

// Used when the user does not exist, so "unknown user" takes as long as "wrong password".
const DUMMY_HASH = await argonHash('timing-equaliser-not-a-real-password', ARGON);

// ---------------- passwords ----------------
export const hashPassword = (plain) => argonHash(plain, ARGON);

/** True only if the password matches. Safe to call with no stored hash. */
export async function verifyPassword(storedHash, plain) {
  try {
    const ok = await argonVerify(storedHash || DUMMY_HASH, plain);
    return ok && Boolean(storedHash);
  } catch {
    return false;
  }
}

export function needsRehash(storedHash) {
  const m = /^\$argon2id\$v=\d+\$m=(\d+),t=(\d+),p=(\d+)\$/.exec(storedHash ?? '');
  if (!m) return true;
  return Number(m[1]) !== ARGON.memoryCost || Number(m[2]) !== ARGON.timeCost || Number(m[3]) !== ARGON.parallelism;
}

// ---------------- random tokens (refresh token, reset token) ----------------
export const newToken = (nbytes = 48) => randomBytes(nbytes).toString('base64url');

/** Tokens are long and random, so a plain SHA-256 is enough. Only the hash is stored. */
export const hashToken = (token) => createHash('sha256').update(token).digest('hex');

// ---------------- access token (JWT) ----------------
export function createAccessToken(userId, role, sessionId) {
  const token = jwt.sign({ sub: String(userId), role, sid: sessionId, type: 'access' }, config.jwtSecret, {
    algorithm: 'HS256',
    expiresIn: config.accessTokenMinutes * 60,
  });
  return { token, expiresIn: config.accessTokenMinutes * 60 };
}

/** Throws if the token is invalid or expired. */
export function decodeAccessToken(token) {
  const data = jwt.verify(token, config.jwtSecret, { algorithms: ['HS256'] });
  if (data.type !== 'access') throw new jwt.JsonWebTokenError('wrong token type');
  return data;
}
