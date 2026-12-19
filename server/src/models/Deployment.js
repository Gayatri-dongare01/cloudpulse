import mongoose from 'mongoose';
import { SERVICE_ENVIRONMENTS } from './Service.js';

export const DEPLOYMENT_STATUSES = ['succeeded', 'failed', 'rolled_back'];

const deploymentSchema = new mongoose.Schema(
  {
    service: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Service',
      required: [true, 'Linked service is required'],
      index: true,
    },
    version: {
      type: String,
      required: [true, 'Release version is required'],
      trim: true,
      maxlength: [40, 'Version cannot exceed 40 characters'],
    },
    commitSha: {
      type: String,
      required: [true, 'Commit SHA is required'],
      trim: true,
      match: [/^[a-fA-F0-9]{7,40}$/, 'Commit SHA must be 7 to 40 hexadecimal characters'],
    },
    environment: {
      type: String,
      enum: SERVICE_ENVIRONMENTS,
      default: 'production',
      index: true,
    },
    deployedBy: {
      type: String,
      required: [true, 'Deployer name is required'],
      trim: true,
      maxlength: [60, 'Deployer name cannot exceed 60 characters'],
    },
    status: {
      type: String,
      enum: DEPLOYMENT_STATUSES,
      default: 'succeeded',
      index: true,
    },
    durationSeconds: {
      type: Number,
      default: 60,
      min: [1, 'Duration must be at least 1 second'],
    },
    notes: {
      type: String,
      trim: true,
      default: '',
      maxlength: [500, 'Notes cannot exceed 500 characters'],
    },
    deployedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

export const Deployment = mongoose.model('Deployment', deploymentSchema);
