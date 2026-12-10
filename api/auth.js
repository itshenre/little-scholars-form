import crypto from 'crypto';
import { connectToDatabase } from '../lib/db.js';
import { User } from '../lib/models/User.js';
import { verifyPassword } from '../lib/auth.js';
import {
  SUPER_ADMIN_ID,
  setSessionCookie,
  clearSessionCookie,
  getSessionUser,
} from '../lib/session.js';

const ADMIN_EMAILS = ['admin', 'admin@scholars-services.org'];

/** Constant-time string comparison, so response timing does not leak the password. */
function safeEqual(a, b) {
  const ha = crypto.createHash('sha256').update(String(a)).digest();
  const hb = crypto.createHash('sha256').update(String(b)).digest();
  return crypto.timingSafeEqual(ha, hb);
}

/**
 * POST   /api/auth  -> sign in (sets the httpOnly session cookie)
 * GET    /api/auth  -> who is signed in (401 if nobody)
 * DELETE /api/auth  -> sign out (clears the cookie)
 */
export default async function handler(req, res) {
  try {
    if (req.method === 'GET') {
      const user = await getSessionUser(req);
      if (!user) return res.status(401).json({ error: 'Not signed in.' });
      return res.status(200).json({ success: true, user });
    }

    if (req.method === 'DELETE') {
      clearSessionCookie(req, res);
      return res.status(200).json({ success: true });
    }

    if (req.method !== 'POST') {
      res.setHeader('Allow', ['GET', 'POST', 'DELETE']);
      return res.status(405).json({ error: `Method ${req.method} not allowed.` });
    }

    const { email, password } = req.body || {};

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const normalizedEmail = String(email).toLowerCase().trim();

    // 1. Environment-configured administrator. There is no built-in default
    //    password: if ADMIN_PASSWORD is not set, this account does not exist.
    const adminPassword = process.env.ADMIN_PASSWORD;
    if (adminPassword && ADMIN_EMAILS.includes(normalizedEmail) && safeEqual(password, adminPassword)) {
      const user = {
        id: SUPER_ADMIN_ID,
        name: 'Clinic Administrator',
        email: 'admin@scholars-services.org',
        role: 'admin',
        mustChangePassword: false,
      };
      setSessionCookie(req, res, user);
      return res.status(200).json({ success: true, user });
    }

    // 2. Database staff accounts
    await connectToDatabase();

    const dbUser = await User.findOne({ email: normalizedEmail, isActive: true });

    if (!dbUser || !verifyPassword(password, dbUser.passwordHash)) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    dbUser.lastLoginAt = new Date();
    await dbUser.save();

    const user = {
      id: String(dbUser._id),
      name: dbUser.name,
      email: dbUser.email,
      role: dbUser.role,
      mustChangePassword: Boolean(dbUser.mustChangePassword),
    };
    setSessionCookie(req, res, user);
    return res.status(200).json({ success: true, user });
  } catch (error) {
    console.error('Error in /api/auth handler:', error);
    return res.status(500).json({ error: 'Authentication failed. Please try again.' });
  }
}
