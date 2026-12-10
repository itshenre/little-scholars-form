import { connectToDatabase } from '../lib/db.js';
import { BugReport } from '../lib/models/BugReport.js';
import { getSessionUser, requireStaff } from '../lib/session.js';

/**
 * POST   /api/bug-reports  -> Submit a bug report (staff or parent with invite token)
 * GET    /api/bug-reports  -> Fetch reports (staff only)
 * PATCH  /api/bug-reports  -> Update report status (staff only)
 */
export default async function handler(req, res) {
  try {
    await connectToDatabase();

    // GET: List bug reports (staff only)
    if (req.method === 'GET') {
      if (!(await requireStaff(req, res))) return;

      const { status } = req.query || {};
      const filter = status && status !== 'all' ? { status } : {};

      const reports = await BugReport.find(filter)
        .sort({ createdAt: -1 })
        .lean();

      return res.status(200).json({ success: true, count: reports.length, reports });
    }

    // POST: Submit a bug report (staff or parent)
    if (req.method === 'POST') {
      const { title, description, page, browserInfo, inviteToken } = req.body || {};

      if (!title || !description) {
        return res.status(400).json({ error: 'Title and description are required.' });
      }

      const user = await getSessionUser(req);
      const reportedBy = user ? user.name : 'Parent (Remote)';
      const reportedByEmail = user ? user.email : '';
      const userRole = user ? user.role : 'parent';

      // If not logged in, must have invite token (or just allow anonymous reports)
      // For now, we'll allow anonymous reports too
      const bugReport = await BugReport.create({
        title: title.trim(),
        description: description.trim(),
        page: page || 'unknown',
        browserInfo: browserInfo || '',
        reportedBy,
        reportedByEmail,
        userRole,
      });

      // Send to Teams webhook
      const webhookUrl = process.env.TEAMS_WEBHOOK_URL;
      if (webhookUrl) {
        try {
          const teamsMessage = {
            '@type': 'MessageCard',
            '@context': 'https://schema.org/extensions',
            summary: `Bug Report: ${title}`,
            themeColor: 'e74c3c',
            sections: [
              {
                activityTitle: `🐛 Bug Report from ${reportedBy}`,
                activitySubtitle: 'Status: Open',
                facts: [
                  { name: 'Title', value: title },
                  { name: 'Description', value: description.substring(0, 200) },
                  { name: 'Page', value: page || 'unknown' },
                  { name: 'Reporter', value: reportedBy },
                  { name: 'User Type', value: userRole },
                  { name: 'Reported At', value: new Date().toLocaleString() },
                ],
              },
            ],
            potentialAction: [
              {
                '@type': 'OpenUri',
                name: 'View in Dashboard',
                targets: [
                  {
                    os: 'default',
                    uri: `${process.env.APP_URL || 'https://app.littlescholars.org'}/staff#bugs`,
                  },
                ],
              },
            ],
          };

          await fetch(webhookUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(teamsMessage),
          });
        } catch (err) {
          console.error('Error sending to Teams:', err);
          // Don't fail the report submission if Teams fails
        }
      }

      return res.status(201).json({
        success: true,
        message: 'Bug report submitted successfully. Thank you!',
        reportId: bugReport._id,
      });
    }

    // PATCH: Update bug report status (staff only)
    if (req.method === 'PATCH') {
      if (!(await requireStaff(req, res))) return;

      const { id, status, notes } = req.body || {};

      if (!id) {
        return res.status(400).json({ error: 'Report ID is required.' });
      }

      const updateData = {};
      if (status && ['open', 'in_progress', 'resolved'].includes(status)) {
        updateData.status = status;
      }
      if (notes) {
        updateData.notes = notes;
      }

      const updated = await BugReport.findByIdAndUpdate(
        id,
        { $set: updateData },
        { new: true }
      );

      if (!updated) {
        return res.status(404).json({ error: 'Report not found.' });
      }

      return res.status(200).json({ success: true, report: updated });
    }

    res.setHeader('Allow', ['GET', 'POST', 'PATCH']);
    return res.status(405).json({ error: `Method ${req.method} not allowed.` });
  } catch (error) {
    console.error('Error in /api/bug-reports handler:', error);
    return res.status(500).json({ error: 'Failed to process bug report.' });
  }
}
