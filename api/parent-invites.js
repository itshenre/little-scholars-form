import crypto from 'crypto';
import { connectToDatabase } from '../lib/db.js';
import { ParentInvite } from '../lib/models/ParentInvite.js';
import { requireStaff } from '../lib/session.js';

export default async function handler(req, res) {
  try {
    await connectToDatabase();

    // 1. GET /api/parent-invites?token=... -> Validate token for parent loading the form
    //    GET /api/parent-invites -> List invites for staff dashboard
    if (req.method === 'GET') {
      const { token } = req.query || {};

      // If validating a specific token for remote parent form view
      if (token) {
        const invite = await ParentInvite.findOne({ token }).lean();

        if (!invite) {
          return res.status(404).json({ error: 'Invitation link not found or invalid.' });
        }

        if (invite.status === 'used') {
          return res.status(410).json({
            error: 'This invitation link has already been used to submit an intake form.',
            isUsed: true,
          });
        }

        if (invite.status === 'revoked') {
          return res.status(403).json({ error: 'This invitation link has been revoked by clinic staff.' });
        }

        const now = new Date();
        if (new Date(invite.expiresAt) < now) {
          return res.status(410).json({
            error: 'This invitation link has expired (links are valid for 7 days). Please contact the clinic for a new link.',
            isExpired: true,
          });
        }

        let existingSubmission = null;
        if (invite.mode === 'edit' && invite.submissionId) {
          const { Submission } = await import('../lib/models/Submission.js');
          const sub = await Submission.findById(invite.submissionId).lean();
          if (sub) {
            existingSubmission = {
              _id: sub._id,
              formData: sub.formData,
              version: sub.version || 1,
            };
          }
        }

        return res.status(200).json({
          valid: true,
          invite: {
            token: invite.token,
            mode: invite.mode || 'create',
            preferredLanguage: invite.preferredLanguage || 'en',
            submissionId: invite.submissionId || null,
            parentName: invite.parentName,
            parentEmail: invite.parentEmail,
            childName: invite.childName,
            createdByStaffName: invite.createdByStaffName,
            expiresAt: invite.expiresAt,
          },
          existingSubmission,
        });
      }

      // Staff listing recent invites
      if (!(await requireStaff(req, res))) return;
      const invites = await ParentInvite.find({})
        .sort({ createdAt: -1 })
        .limit(50)
        .lean();

      return res.status(200).json({
        success: true,
        invites,
      });
    }

    // 2. POST /api/parent-invites -> Generate a new 7-day invite
    if (req.method === 'POST') {
      const staff = await requireStaff(req, res);
      if (!staff) return;
      const { parentName, parentEmail, childName, notes, mode, submissionId, preferredLanguage } = req.body || {};

      const token = crypto.randomBytes(24).toString('hex');
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + 7); // 7-day expiration

      const invite = await ParentInvite.create({
        token,
        mode: mode === 'edit' ? 'edit' : 'create',
        preferredLanguage: ['en', 'es', 'zh'].includes(preferredLanguage) ? preferredLanguage : 'en',
        submissionId: submissionId || undefined,
        parentName: parentName ? String(parentName).trim() : '',
        parentEmail: parentEmail ? String(parentEmail).trim().toLowerCase() : '',
        childName: childName ? String(childName).trim() : '',
        notes: notes ? String(notes).trim() : '',
        // Taken from the session, not the request, so it cannot be spoofed.
        createdByStaffName: staff.name || 'Staff Member',
        createdByStaffEmail: staff.email || '',
        expiresAt,
        status: 'active',
      });

      return res.status(201).json({
        success: true,
        invite,
        token: invite.token,
        expiresAt: invite.expiresAt,
      });
    }

    // 3. PATCH /api/parent-invites -> Revoke an invite
    if (req.method === 'PATCH') {
      if (!(await requireStaff(req, res))) return;
      const { id, action } = req.body || {};
      if (!id) {
        return res.status(400).json({ error: 'Invite ID is required.' });
      }

      if (action === 'revoke') {
        const invite = await ParentInvite.findByIdAndUpdate(
          id,
          { status: 'revoked' },
          { new: true }
        );
        return res.status(200).json({ success: true, invite });
      }

      return res.status(400).json({ error: 'Unsupported action.' });
    }

    res.setHeader('Allow', ['GET', 'POST', 'PATCH']);
    return res.status(405).json({ error: `Method ${req.method} not allowed.` });
  } catch (error) {
    console.error('Error handling parent invites:', error);
    return res.status(500).json({
      error: 'Failed to process parent invitation request.',
    });
  }
}
