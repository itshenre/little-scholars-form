import { connectToDatabase } from '../lib/db.js';
import { User } from '../lib/models/User.js';
import { verifyPassword, hashPassword } from '../lib/auth.js';
import { requireStaff, SUPER_ADMIN_ID } from '../lib/session.js';

/**
 * POST /api/change-password
 * Changes the password of the signed-in staff member only: the account comes
 * from the session cookie, never from the request body, so nobody can change
 * someone else's password. The current password is required, except on the
 * forced first-login change (mustChangePassword).
 */
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', ['POST']);
    return res.status(405).json({ error: `Method ${req.method} not allowed.` });
  }

  try {
    const sessionUser = await requireStaff(req, res);
    if (!sessionUser) return;

    const { currentPassword, newPassword } = req.body || {};

    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({ error: 'New password must be at least 6 characters long.' });
    }

    if (sessionUser.id === SUPER_ADMIN_ID) {
      return res.status(400).json({
        error: 'The master administrator password is configured via system environment settings.',
      });
    }

    await connectToDatabase();

    const user = await User.findOne({ _id: sessionUser.id, isActive: true });
    if (!user) {
      return res.status(404).json({ error: 'Staff account not found.' });
    }

    if (!user.mustChangePassword || currentPassword) {
      if (!currentPassword || !verifyPassword(currentPassword, user.passwordHash)) {
        return res.status(401).json({ error: 'Current password is incorrect.' });
      }
    }

    user.passwordHash = hashPassword(newPassword);
    user.mustChangePassword = false;
    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Password changed successfully.',
      user: {
        id: String(user._id),
        name: user.name,
        email: user.email,
        role: user.role,
        mustChangePassword: false,
      },
    });
  } catch (error) {
    console.error('Error changing password:', error);
    return res.status(500).json({ error: 'Failed to update password. Please try again.' });
  }
}
