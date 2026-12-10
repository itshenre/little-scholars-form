import crypto from 'crypto';
import { connectToDatabase } from './db.js';
import { User } from './models/User.js';

/**
 * Server-side staff sessions.
 *
 * On login the server issues a signed cookie (HMAC-SHA256 with SESSION_SECRET).
 * It is httpOnly, so page scripts cannot read or forge it, and every staff API
 * route verifies it before touching data. The browser-side "logged in" state
 * is only for display: without this cookie the API returns 401, so typing an
 * API address into the address bar gets nothing.
 */

const COOKIE_NAME = 'ls_session';
const SESSION_HOURS = 12;
export const SUPER_ADMIN_ID = 'super-admin';

let devSecret = null;

function getSecret() {
  const secret = process.env.SESSION_SECRET;
  if (secret && secret.length >= 32) return secret;

  // In production, never run with a missing or weak secret: fail closed.
  if (process.env.NODE_ENV === 'production' || process.env.VERCEL) {
    throw new Error('SESSION_SECRET is not set (or shorter than 32 characters). Staff login is disabled until it is configured.');
  }
  // Local dev only: a random per-process secret (sessions end when the server restarts).
  if (!devSecret) {
    devSecret = crypto.randomBytes(32).toString('hex');
    console.warn('[session] SESSION_SECRET not set: using a temporary dev secret.');
  }
  return devSecret;
}

const b64url = (buf) => Buffer.from(buf).toString('base64url');
const sign = (data) => crypto.createHmac('sha256', getSecret()).update(data).digest('base64url');

function createToken(user) {
  const payload = {
    sub: String(user.id),
    name: user.name,
    email: user.email,
    role: user.role,
    exp: Date.now() + SESSION_HOURS * 60 * 60 * 1000,
  };
  const body = b64url(JSON.stringify(payload));
  return `${body}.${sign(body)}`;
}

function readToken(token) {
  if (!token || typeof token !== 'string' || !token.includes('.')) return null;
  const [body, sig] = token.split('.');
  const expected = sign(body);
  const a = Buffer.from(sig || '');
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
    if (!payload.exp || payload.exp < Date.now()) return null;
    return payload;
  } catch {
    return null;
  }
}

function parseCookies(req) {
  const header = req.headers?.cookie || '';
  const out = {};
  for (const part of header.split(';')) {
    const i = part.indexOf('=');
    if (i > -1) out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim());
  }
  return out;
}

function isHttps(req) {
  return req.headers?.['x-forwarded-proto'] === 'https' || Boolean(req.socket?.encrypted);
}

function cookieAttrs(req, maxAgeSeconds) {
  const attrs = ['Path=/', 'HttpOnly', 'SameSite=Strict', `Max-Age=${maxAgeSeconds}`];
  if (isHttps(req)) attrs.push('Secure');
  return attrs.join('; ');
}

export function setSessionCookie(req, res, user) {
  const token = createToken(user);
  res.setHeader('Set-Cookie', `${COOKIE_NAME}=${encodeURIComponent(token)}; ${cookieAttrs(req, SESSION_HOURS * 3600)}`);
}

export function clearSessionCookie(req, res) {
  res.setHeader('Set-Cookie', `${COOKIE_NAME}=; ${cookieAttrs(req, 0)}`);
}

/**
 * Returns the signed-in staff member, or null. For database accounts it also
 * confirms the account still exists and is active, so deactivating or deleting
 * a staff member cuts off their access immediately, and role changes apply
 * on the next request.
 */
export async function getSessionUser(req) {
  const payload = readToken(parseCookies(req)[COOKIE_NAME]);
  if (!payload) return null;

  if (payload.sub === SUPER_ADMIN_ID) {
    // The env-configured administrator only exists while ADMIN_PASSWORD is set.
    if (!process.env.ADMIN_PASSWORD) return null;
    return { id: SUPER_ADMIN_ID, name: payload.name, email: payload.email, role: 'admin' };
  }

  await connectToDatabase();
  const user = await User.findOne({ _id: payload.sub, isActive: true }, '-passwordHash').lean();
  if (!user) return null;
  return {
    id: String(user._id),
    name: user.name,
    email: user.email,
    role: user.role,
    mustChangePassword: Boolean(user.mustChangePassword),
  };
}

/**
 * Guard for staff-only routes. Sends 401/403 and returns null when the caller
 * may not proceed; otherwise returns the staff member.
 *   const user = await requireStaff(req, res); if (!user) return;
 *   const admin = await requireStaff(req, res, ['admin']); if (!admin) return;
 */
export async function requireStaff(req, res, roles) {
  const user = await getSessionUser(req);
  if (!user) {
    res.status(401).json({ error: 'Please sign in to continue.' });
    return null;
  }
  if (roles && !roles.includes(user.role)) {
    res.status(403).json({ error: 'You do not have permission to do that.' });
    return null;
  }
  return user;
}

/** Looks up an invite that is active, unexpired, and (optionally) of the given mode. */
export async function findUsableInvite(token, mode) {
  if (!token || typeof token !== 'string') return null;
  const { ParentInvite } = await import('./models/ParentInvite.js');
  await connectToDatabase();
  const invite = await ParentInvite.findOne({ token }).lean();
  if (!invite || invite.status !== 'active') return null;
  if (new Date(invite.expiresAt) < new Date()) return null;
  if (mode && (invite.mode || 'create') !== mode) return null;
  return invite;
}

/**
 * For a parent editing an intake they already submitted: the invite must be
 * linked to that exact submission, unrevoked, and unexpired. It may already be
 * marked "used" (it is marked used on the first submit, and the thank-you page
 * still lets the parent correct their answers within the 7-day window).
 */
export async function findInviteForSubmission(token, submissionId) {
  if (!token || typeof token !== 'string' || !submissionId) return null;
  const { ParentInvite } = await import('./models/ParentInvite.js');
  await connectToDatabase();
  const invite = await ParentInvite.findOne({ token }).lean();
  if (!invite || invite.status === 'revoked') return null;
  if (new Date(invite.expiresAt) < new Date()) return null;
  if (!invite.submissionId || String(invite.submissionId) !== String(submissionId)) return null;
  return invite;
}
