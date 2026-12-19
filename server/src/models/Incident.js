import mongoose from 'mongoose';

export const INCIDENT_SEVERITIES = ['SEV-1', 'SEV-2', 'SEV-3', 'SEV-4'];
export const INCIDENT_STATUSES = ['open', 'investigating', 'mitigated', 'resolved'];

const timelineEntrySchema = new mongoose.Schema(
  {
    author: {
      type: String,
      required: true,
      trim: true,
      maxlength: 60,
    },
    message: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500,
    },
    statusAtTime: {
      type: String,
      enum: INCIDENT_STATUSES,
      required: true,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: true }
);

const incidentSchema = new mongoose.Schema(
  {
    incidentKey: {
      type: String,
      unique: true,
      uppercase: true,
      trim: true,
    },
    title: {
      type: String,
      required: [true, 'Incident title is required'],
      trim: true,
      minlength: [4, 'Incident title must be at least 4 characters'],
      maxlength: [140, 'Incident title cannot exceed 140 characters'],
    },
    description: {
      type: String,
      required: [true, 'Incident description is required'],
      trim: true,
      maxlength: [2000, 'Incident description cannot exceed 2000 characters'],
    },
    service: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Service',
      required: [true, 'Linked service is required'],
      index: true,
    },
    severity: {
      type: String,
      enum: INCIDENT_SEVERITIES,
      default: 'SEV-2',
      index: true,
    },
    status: {
      type: String,
      enum: INCIDENT_STATUSES,
      default: 'open',
      index: true,
    },
    commander: {
      type: String,
      required: [true, 'Incident commander is required'],
      trim: true,
      default: 'On-Call SRE',
      maxlength: [60, 'Commander name cannot exceed 60 characters'],
    },
    impactSummary: {
      type: String,
      trim: true,
      default: '',
      maxlength: [500, 'Impact summary cannot exceed 500 characters'],
    },
    rootCause: {
      type: String,
      trim: true,
      default: '',
      maxlength: [1000, 'Root cause cannot exceed 1000 characters'],
    },
    timeline: {
      type: [timelineEntrySchema],
      default: [],
    },
    resolvedAt: {
      type: Date,
      default: null,
    },
    mttrMinutes: {
      type: Number,
      default: null,
      min: 0,
    },
  },
  {
    timestamps: true,
  }
);

// Assign a readable incident key (e.g. INC-4821) when first created.
incidentSchema.pre('validate', function assignIncidentKey(next) {
  if (!this.incidentKey) {
    const suffix = String(Date.now()).slice(-4) + Math.floor(10 + Math.random() * 89);
    this.incidentKey = `INC-${suffix}`;
  }
  next();
});

export const Incident = mongoose.model('Incident', incidentSchema);
