import { connectToDatabase } from '../lib/db.js';
import { User } from '../lib/models/User.js';
import { hashPassword } from '../lib/auth.js';
import { requireStaff } from '../lib/session.js';

const ROLES = ['staff', 'clinician', 'admin'];

export default async function handler(req, res) {
  try {
    // Managing staff accounts is admin-only.
    const admin = await requireStaff(req, res, ['admin']);
    if (!admin) return;

    await connectToDatabase();

    // 1. GET /api/staff-users - List all staff
    if (req.method === 'GET') {
      const users = await User.find({}, '-passwordHash')
        .sort({ createdAt: -1 })
        .lean();

      return res.status(200).json({ success: true, users });
    }

    // 2. POST /api/staff-users - Create a new staff account
    if (req.method === 'POST') {
      const { name, email, password, role } = req.body || {};

      if (!name || !email || !password) {
        return res.status(400).json({
          error: 'Name, email, and password are required to create a staff account.',
        });
      }

      if (password.length < 6) {
        return res.status(400).json({
          error: 'Password must be at least 6 characters long.',
        });
      }

      const normalizedEmail = email.toLowerCase().trim();

      const existing = await User.findOne({ email: normalizedEmail });
      if (existing) {
        return res.status(409).json({
          error: `A staff account with email "${normalizedEmail}" already exists.`,
        });
      }

      const passwordHash = hashPassword(password);

      const newUser = await User.create({
        name: name.trim(),
        email: normalizedEmail,
        passwordHash,
        role: ROLES.includes(role) ? role : 'staff',
        isActive: true,
        mustChangePassword: true,
      });

      return res.status(201).json({
        success: true,
        message: 'Staff account created successfully.',
        user: {
          id: newUser._id,
          name: newUser.name,
          email: newUser.email,
          role: newUser.role,
          isActive: newUser.isActive,
          mustChangePassword: newUser.mustChangePassword,
        },
      });
    }

    // 3. PATCH /api/staff-users - Update role or active state
    if (req.method === 'PATCH') {
      const { id, role, isActive, password } = req.body || {};

      if (!id) {
        return res.status(400).json({ error: 'User ID is required.' });
      }

      const updateData = {};
      if (role) {
        if (!ROLES.includes(role)) return res.status(400).json({ error: 'Unknown role.' });
        updateData.role = role;
      }
      if (typeof isActive === 'boolean') updateData.isActive = isActive;
      if (password && password.length >= 6) {
        updateData.passwordHash = hashPassword(password);
      }

      const updated = await User.findByIdAndUpdate(
        id,
        { $set: updateData },
        { new: true, select: '-passwordHash' }
      );

      if (!updated) {
        return res.status(404).json({ error: 'Staff account not found.' });
      }

      return res.status(200).json({
        success: true,
        message: 'Staff account updated successfully.',
        user: updated,
      });
    }

    // 4. DELETE /api/staff-users - Delete staff account
    if (req.method === 'DELETE') {
      const id = req.query.id || req.body?.id;

      if (!id) {
        return res.status(400).json({ error: 'User ID is required.' });
      }

      const deleted = await User.findByIdAndDelete(id);

      if (!deleted) {
        return res.status(404).json({ error: 'Staff account not found.' });
      }

      return res.status(200).json({
        success: true,
        message: `Account for ${deleted.name} was removed.`,
      });
    }

    res.setHeader('Allow', ['GET', 'POST', 'PATCH', 'DELETE']);
    return res.status(405).json({ error: `Method ${req.method} not allowed.` });
  } catch (error) {
    console.error('Error in /api/staff-users handler:', error);
    return res.status(500).json({
      error: 'Failed to manage staff accounts.',
      details: error.message,
    });
  }
}
