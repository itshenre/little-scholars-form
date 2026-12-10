import { connectToDatabase } from '../lib/db.js';
import { Submission } from '../lib/models/Submission.js';

export default async function handler(req, res) {
  // Only allow POST
  if (req.method !== 'POST') {
    res.setHeader('Allow', ['POST']);
    return res.status(405).json({
      error: `Method ${req.method} not allowed. Please use POST.`,
    });
  }

  try {
    const payload = req.body;

    if (!payload || (typeof payload === 'object' && Object.keys(payload).length === 0)) {
      return res.status(400).json({ error: 'Request body cannot be empty.' });
    }

    // Connect to Azure DocumentDB / MongoDB
    await connectToDatabase();

    // Extract quick-lookup contact information from either raw nested or flattened form payloads
    const childName =
      payload.ChildFirstName || payload.ChildLastName
        ? `${payload.ChildFirstName || ''} ${payload.ChildLastName || ''}`.trim()
        : payload.client
          ? `${payload.client.childFirstName || ''} ${payload.client.childLastName || ''}`.trim()
          : '';

    const parentName =
      payload.ParentGuardianName ||
      payload.SignatoryName ||
      payload.client?.parentGuardianName ||
      payload.consent?.signatoryName ||
      '';

    const parentEmail =
      payload.EmailAddress ||
      payload.client?.emailAddress ||
      '';

    const parentPhone =
      payload.PrimaryPhone ||
      payload.client?.primaryPhone ||
      '';

    // Staff attribution or Remote Parent attribution
    const inviteToken = payload.inviteToken;
    const isRemoteParent = Boolean(payload.isRemoteParent);
    // Never persist the bearer token inside the stored form document
    const { inviteToken: _omitToken, ...storedFormData } = payload;
    const intakeConductedBy = payload.intakeConductedBy || (isRemoteParent ? 'Parent (Remote Invitation)' : 'Staff Member');
    const intakeStaffEmail = payload.intakeStaffEmail || '';
    const intakeStaffRole = payload.intakeStaffRole || (isRemoteParent ? 'Parent / Remote' : 'Staff');

    // Create and save document in Azure DocumentDB
    const submission = await Submission.create({
      childName,
      parentName,
      parentEmail,
      parentPhone,
      intakeConductedBy,
      intakeStaffEmail,
      intakeStaffRole,
      formData: storedFormData,
      activityLog: [
        {
          action: isRemoteParent ? 'Intake Submitted Remotely by Parent' : 'Intake Conducted & Submitted',
          performedBy: intakeConductedBy,
          performedByEmail: intakeStaffEmail,
          timestamp: new Date(),
          details: isRemoteParent
            ? `Completed online by parent via 7-day secure invite token`
            : `Intake conducted by ${intakeConductedBy} (${intakeStaffRole})`,
        },
      ],
    });

    // If submitted using an invite token, mark the invite as used
    if (inviteToken) {
      try {
        const { ParentInvite } = await import('../lib/models/ParentInvite.js');
        await ParentInvite.findOneAndUpdate(
          { token: inviteToken },
          {
            status: 'used',
            usedAt: new Date(),
            submissionId: submission._id,
          }
        );
      } catch (inviteErr) {
        console.error('Error marking invite as used:', inviteErr);
      }
    }

    console.log(`Saved intake submission to Azure DocumentDB with ID: ${submission._id} by ${intakeConductedBy}`);

    return res.status(201).json({
      success: true,
      message: 'Intake form submitted and saved successfully.',
      id: submission._id,
      submittedAt: submission.createdAt,
    });
  } catch (error) {
    console.error('Error handling intake submission:', error);

    return res.status(500).json({
      error: 'Failed to save submission to database.',
      details: error.message,
    });
  }
}