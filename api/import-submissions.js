import { Submission } from '../lib/models/Submission.js';
import { connectDB } from '../lib/db.js';
import { requireStaff } from '../lib/session.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // Require staff authentication
    await requireStaff(req, res);
    const user = req.user;

    if (!user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    // Validate required fields
    const { childName, parentName, parentEmail, parentPhone, intakeConductedBy, formData, submittedAt } = req.body;

    if (!childName || !parentName || !parentEmail || !formData) {
      return res.status(400).json({
        error: 'Missing required fields: childName, parentName, parentEmail, formData',
      });
    }

    await connectDB();

    // Check if submission already exists (by child name + parent email combination)
    const existing = await Submission.findOne({
      childName,
      parentEmail,
    });

    if (existing) {
      return res.status(409).json({
        error: `Submission already exists for ${childName} (${parentEmail})`,
        existingId: existing._id,
      });
    }

    // Create new submission - preserve original dates and parent info
    const submission = new Submission({
      childName,
      parentName,
      parentEmail,
      parentPhone: parentPhone || '',
      intakeConductedBy: intakeConductedBy || parentName, // Keep original parent name
      intakeStaffEmail: '', // No staff email since parent submitted
      intakeStaffRole: 'parent', // Keep as parent submission
      status: 'new',
      formData,
      submittedAt: submittedAt ? new Date(submittedAt) : new Date(), // Preserve original date if provided
      version: 1,
    });

    // Add import activity log
    submission.activityLog.push({
      action: 'imported',
      performedBy: user.name || user.email,
      performedByEmail: user.email,
      timestamp: new Date(),
      details: `Imported from legacy database by ${user.name || user.email}`,
    });

    await submission.save();

    return res.status(201).json({
      success: true,
      message: `Submission imported successfully for ${childName}`,
      submissionId: submission._id,
      childName: submission.childName,
      parentName: submission.parentName,
      parentEmail: submission.parentEmail,
    });
  } catch (error) {
    console.error('Import error:', error);
    return res.status(500).json({
      error: 'Failed to import submission',
      details: error.message,
    });
  }
}
