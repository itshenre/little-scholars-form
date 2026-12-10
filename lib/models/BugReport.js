import mongoose from 'mongoose';

const BugReportSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    page: {
      type: String,
      default: 'unknown',
    },
    browserInfo: {
      type: String,
      default: '',
    },
    reportedBy: {
      type: String,
      default: 'Anonymous',
    },
    reportedByEmail: {
      type: String,
      default: '',
    },
    userRole: {
      type: String,
      enum: ['staff', 'parent'],
      default: 'parent',
    },
    status: {
      type: String,
      enum: ['open', 'in_progress', 'resolved'],
      default: 'open',
      index: true,
    },
    notes: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
    collection: 'bug_reports',
  }
);

export const BugReport =
  mongoose.models.BugReport || mongoose.model('BugReport', BugReportSchema);
