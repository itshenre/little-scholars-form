import { connectToDatabase } from '../lib/db.js';
import { Submission } from '../lib/models/Submission.js';
import { diffFormData, extractContactFields } from '../lib/diffFormData.js';
import { getSessionUser, requireStaff, findInviteForSubmission } from '../lib/session.js';

const STATUSES = ['new', 'in_review', 'contacted', 'completed', 'archived'];
const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export default async function handler(req, res) {
  try {
    await connectToDatabase();

    // 1. GET /api/submissions - Fetch submissions (staff only)
    if (req.method === 'GET') {
      if (!(await requireStaff(req, res))) return;
      const { status, q } = req.query;

      let filter = {};

      if (status && status !== 'all') {
        filter.status = status;
      }

      if (q && typeof q === 'string' && q.trim().length > 0) {
        const queryRegex = new RegExp(escapeRegex(q.trim()), 'i');
        filter.$or = [
          { childName: queryRegex },
          { parentName: queryRegex },
          { parentEmail: queryRegex },
          { parentPhone: queryRegex },
        ];
      }

      const submissions = await Submission.find(filter)
        .sort({ createdAt: -1 })
        .limit(200)
        .lean();

      return res.status(200).json({
        success: true,
        count: submissions.length,
        submissions,
      });
    }

    // 2. PATCH /api/submissions - Update status, edit formData with versioning, or append internal notes
    if (req.method === 'PATCH') {
      const { id, status, note, staffName, staffEmail, action, formData, editedBy, editedByEmail, editedByRole, inviteToken } = req.body || {};

      if (!id) {
        return res.status(400).json({ error: 'Submission ID is required.' });
      }

      // Staff may do anything below. A parent may only save edits to the one
      // intake their invite link belongs to, and gets nothing else back.
      const staff = await getSessionUser(req);
      const parentInvite = staff
        ? null
        : action === 'edit_submission'
        ? await findInviteForSubmission(inviteToken, id)
        : null;
      if (!staff && !parentInvite) {
        return res.status(401).json({ error: 'Please sign in to continue.' });
      }

      const submission = await Submission.findById(id);
      if (!submission) {
        return res.status(404).json({ error: 'Submission not found.' });
      }

      // Attribution comes from the verified session, not the request body.
      const actorName = staff ? staff.name : 'Parent (Remote Invitation)';
      const actorEmail = staff ? staff.email : '';

      // Action A: Add Clinical Note
      if (action === 'add_note' && note && note.trim().length > 0) {
        submission.internalNotes.push({
          author: actorName,
          authorEmail: actorEmail,
          text: note.trim(),
          createdAt: new Date(),
        });

        submission.activityLog.push({
          action: 'Internal Note Added',
          performedBy: actorName,
          performedByEmail: actorEmail,
          timestamp: new Date(),
          details: `Added note: "${note.trim().slice(0, 50)}${note.trim().length > 50 ? '...' : ''}"`,
        });

        await submission.save();

        return res.status(200).json({
          success: true,
          message: 'Note added successfully.',
          submission,
        });
      }

      // Action A2: Edit Submission with Versioning & Field-Level Diff
      if (action === 'edit_submission' && formData && typeof formData === 'object') {
        const editorName = staff ? staff.name : editedBy || actorName;
        const editorEmail = staff ? staff.email : editedByEmail || '';
        const editorRole = staff ? staff.role : 'Parent / Remote';
        // flattenFormData() stamps SubmittedAt = now on every call; keep the original
        if (submission.formData?.SubmittedAt) {
          formData.SubmittedAt = submission.formData.SubmittedAt;
        }
        const changes = diffFormData(submission.formData, formData);
        const nextVersion = (submission.version || 1) + 1;
        const now = new Date();

        submission.versions = submission.versions || [];
        submission.versions.push({
          version: nextVersion,
          editedAt: now,
          editedBy: editorName,
          editedByRole: editorRole,
          changes,
          previousFormData: submission.formData,
        });

        submission.version = nextVersion;
        submission.lastEditedAt = now;
        submission.lastEditedBy = editorName;
        submission.formData = formData;

        const contacts = extractContactFields(formData);
        if (contacts.childName) submission.childName = contacts.childName;
        if (contacts.parentName) submission.parentName = contacts.parentName;
        if (contacts.parentEmail) submission.parentEmail = contacts.parentEmail;
        if (contacts.parentPhone) submission.parentPhone = contacts.parentPhone;

        const changedSummary =
          changes.length > 0
            ? `Updated ${changes.length} field(s): ${changes.slice(0, 5).map((c) => c.field).join(', ')}${changes.length > 5 ? '...' : ''}`
            : 'Saved with no field changes';

        submission.activityLog.push({
          action: `${editorRole === 'Parent / Remote' ? 'Client' : 'Staff'} Updated Submission (v${nextVersion})`,
          performedBy: editorName,
          performedByEmail: editorEmail,
          timestamp: now,
          details: changedSummary,
        });

        await submission.save();

        if (inviteToken) {
          try {
            const { ParentInvite } = await import('../lib/models/ParentInvite.js');
            await ParentInvite.findOneAndUpdate(
              { token: inviteToken },
              { status: 'used', usedAt: now, submissionId: submission._id }
            );
          } catch (inviteErr) {
            console.error('Error marking edit invite as used:', inviteErr);
          }
        }

        if (!staff) {
          // Parents get confirmation only: no notes, activity log, or history.
          return res.status(200).json({
            success: true,
            message: `Submission updated to version ${nextVersion}.`,
            version: nextVersion,
          });
        }

        return res.status(200).json({
          success: true,
          message: `Submission updated to version ${nextVersion}.`,
          submission,
          version: nextVersion,
          changes,
        });
      }

      // Action B: Status Update
      if (status && !STATUSES.includes(status)) {
        return res.status(400).json({ error: 'Unknown status.' });
      }
      if (status && status !== submission.status) {
        const oldStatus = submission.status;
        submission.status = status;

        submission.activityLog.push({
          action: `Status changed to ${status.toUpperCase().replace('_', ' ')}`,
          performedBy: actorName,
          performedByEmail: actorEmail,
          timestamp: new Date(),
          details: `Changed status from "${oldStatus}" to "${status}"`,
        });

        await submission.save();

        return res.status(200).json({
          success: true,
          message: 'Status updated successfully.',
          submission,
        });
      }

      return res.status(200).json({ success: true, submission });
    }

    // 3. DELETE /api/submissions - Optional permanent removal
    // Records should normally be archived, not deleted; only an admin may delete.
    if (req.method === 'DELETE') {
      if (!(await requireStaff(req, res, ['admin']))) return;
      const id = req.query.id || req.body?.id;
      if (!id) {
        return res.status(400).json({ error: 'Submission ID is required.' });
      }

      const deleted = await Submission.findByIdAndDelete(id);
      if (!deleted) {
        return res.status(404).json({ error: 'Submission not found.' });
      }

      return res.status(200).json({
        success: true,
        message: 'Submission deleted successfully.',
      });
    }

    res.setHeader('Allow', ['GET', 'PATCH', 'DELETE']);
    return res.status(405).json({ error: `Method ${req.method} not allowed.` });
  } catch (error) {
    console.error('Error in /api/submissions handler:', error);
    return res.status(500).json({
      error: 'Failed to process submission request.',
      details: error.message,
    });
  }
}
