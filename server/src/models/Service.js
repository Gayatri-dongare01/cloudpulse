import mongoose from 'mongoose';

export const SERVICE_ENVIRONMENTS = ['production', 'staging', 'development'];
export const SERVICE_STATUSES = ['operational', 'degraded', 'outage', 'maintenance'];

function toSlug(value) {
  return String(value)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const serviceSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Service name is required'],
      trim: true,
      minlength: [2, 'Service name must be at least 2 characters'],
      maxlength: [80, 'Service name cannot exceed 80 characters'],
      unique: true,
    },
    slug: {
      type: String,
      unique: true,
      lowercase: true,
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Service description is required'],
      trim: true,
      maxlength: [300, 'Description cannot exceed 300 characters'],
    },
    environment: {
      type: String,
      enum: SERVICE_ENVIRONMENTS,
      default: 'production',
      index: true,
    },
    region: {
      type: String,
      trim: true,
      default: 'ap-south-1',
      maxlength: [40, 'Region cannot exceed 40 characters'],
    },
    ownerTeam: {
      type: String,
      required: [true, 'Owner team is required'],
      trim: true,
      maxlength: [60, 'Owner team cannot exceed 60 characters'],
    },
    status: {
      type: String,
      enum: SERVICE_STATUSES,
      default: 'operational',
      index: true,
    },
    slaTarget: {
      type: Number,
      default: 99.9,
      min: [90, 'SLA target must be at least 90%'],
      max: [100, 'SLA target cannot exceed 100%'],
    },
    uptimePercent: {
      type: Number,
      default: 99.95,
      min: [0, 'Uptime percentage cannot be negative'],
      max: [100, 'Uptime percentage cannot exceed 100%'],
    },
    latencyMs: {
      type: Number,
      default: 45,
      min: [0, 'Latency cannot be negative'],
    },
    repoUrl: {
      type: String,
      trim: true,
      default: '',
    },
    runbookUrl: {
      type: String,
      trim: true,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

// Generate URL-safe slug automatically whenever name is created or modified.
serviceSchema.pre('validate', function generateSlug(next) {
  if (this.name && (!this.slug || this.isModified('name'))) {
    this.slug = toSlug(this.name);
  }
  next();
});

export const Service = mongoose.model('Service', serviceSchema);
