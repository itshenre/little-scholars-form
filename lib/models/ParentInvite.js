import mongoose from 'mongoose';

const ParentInviteSchema = new mongoose.Schema(
  {
    token: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    parentName: {
      type: String,
      trim: true,
      default: '',
    },
    parentEmail: {
      type: String,
      trim: true,
      lowercase: true,
      default: '',
    },
    childName: {
      type: String,
      trim: true,
      default: '',
    },
    notes: {
      type: String,
      trim: true,
      default: '',
    },
    createdByStaffName: {
      type: String,
      required: true,
      default: 'Staff Member',
    },
    createdByStaffEmail: {
      type: String,
      default: '',
    },
    expiresAt: {
      type: Date,
      required: true,
      index: true,
    },
    status: {
      type: String,
      enum: ['active', 'used', 'expired', 'revoked'],
      default: 'active',
      index: true,
    },
    usedAt: {
      type: Date,
    },
    submissionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Submission',
    },
    mode: {
      type: String,
      enum: ['create', 'edit'],
      default: 'create',
    },
    preferredLanguage: {
      type: String,
      enum: ['en', 'es', 'zh'],
      default: 'en',
    },
  },
  {
    timestamps: true,
    collection: 'parent_invites',
  }
);

export const ParentInvite =
  mongoose.models.ParentInvite || mongoose.model('ParentInvite', ParentInviteSchema);
