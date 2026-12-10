import mongoose from 'mongoose';

/**
 * Intake submission.
 *
 * Rebuilt on 2026-12-08: this file had been overwritten with a copy of the
 * /api/submissions handler, so the model was missing. Fields are taken from how
 * the API and dashboard use them; the collection name was confirmed against the
 * live database. `strict: false` keeps any field older records carry that is
 * not listed here.
 */

const NoteSchema = new mongoose.Schema(
  {
    author: { type: String, default: 'Staff Member' },
    authorEmail: { type: String, default: '' },
    text: { type: String, required: true },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const ActivitySchema = new mongoose.Schema(
  {
    action: { type: String, required: true },
    performedBy: { type: String, default: '' },
    performedByEmail: { type: String, default: '' },
    timestamp: { type: Date, default: Date.now },
    details: { type: String, default: '' },
  },
  { _id: true }
);

const VersionSchema = new mongoose.Schema(
  {
    version: { type: Number, required: true },
    editedAt: { type: Date, default: Date.now },
    editedBy: { type: String, default: '' },
    editedByRole: { type: String, default: '' },
    changes: { type: [mongoose.Schema.Types.Mixed], default: [] },
    previousFormData: { type: mongoose.Schema.Types.Mixed },
  },
  { _id: true }
);

const SubmissionSchema = new mongoose.Schema(
  {
    childName: { type: String, trim: true, default: '' },
    parentName: { type: String, trim: true, default: '' },
    parentEmail: { type: String, trim: true, lowercase: true, default: '' },
    parentPhone: { type: String, trim: true, default: '' },

    intakeConductedBy: { type: String, default: '' },
    intakeStaffEmail: { type: String, default: '' },
    intakeStaffRole: { type: String, default: '' },

    status: {
      type: String,
      enum: ['new', 'in_review', 'contacted', 'completed', 'archived'],
      default: 'new',
      index: true,
    },

    formData: { type: mongoose.Schema.Types.Mixed, default: {} },
    submittedAt: { type: Date, default: Date.now },

    internalNotes: { type: [NoteSchema], default: [] },
    activityLog: { type: [ActivitySchema], default: [] },

    version: { type: Number, default: 1 },
    versions: { type: [VersionSchema], default: [] },
    lastEditedAt: { type: Date },
    lastEditedBy: { type: String },
  },
  {
    timestamps: true,
    collection: 'intake_submissions',
    strict: false,
    minimize: false,
  }
);

export const Submission =
  mongoose.models.Submission || mongoose.model('Submission', SubmissionSchema);
