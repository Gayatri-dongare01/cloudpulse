import { z } from 'zod';
import { SERVICE_ENVIRONMENTS, SERVICE_STATUSES } from '../models/Service.js';
import { INCIDENT_SEVERITIES, INCIDENT_STATUSES } from '../models/Incident.js';
import { DEPLOYMENT_STATUSES } from '../models/Deployment.js';

const optionalUrlSchema = z
  .string()
  .trim()
  .refine(
    (val) => val === '' || /^https?:\/\/.+/.test(val),
    'Must be a valid http:// or https:// URL'
  )
  .optional();

export const createServiceSchema = z.object({
  name: z.string().trim().min(2, 'Service name must be at least 2 characters').max(80),
  description: z.string().trim().min(4, 'Description must be at least 4 characters').max(300),
  environment: z.enum(SERVICE_ENVIRONMENTS).default('production'),
  region: z.string().trim().min(2).max(40).default('ap-south-1'),
  ownerTeam: z.string().trim().min(2, 'Owner team is required').max(60),
  status: z.enum(SERVICE_STATUSES).default('operational'),
  slaTarget: z.coerce.number().min(90).max(100).default(99.9),
  uptimePercent: z.coerce.number().min(0).max(100).default(99.95),
  latencyMs: z.coerce.number().min(0).default(45),
  repoUrl: optionalUrlSchema,
  runbookUrl: optionalUrlSchema,
});

export const updateServiceSchema = createServiceSchema.partial();

export const createIncidentSchema = z.object({
  title: z.string().trim().min(4, 'Title must be at least 4 characters').max(140),
  description: z.string().trim().min(5, 'Description must be at least 5 characters').max(2000),
  service: z.string().trim().min(1, 'Service ID is required'),
  severity: z.enum(INCIDENT_SEVERITIES).default('SEV-2'),
  commander: z.string().trim().min(2).max(60).default('On-Call SRE'),
  impactSummary: z.string().trim().max(500).optional().default(''),
});

export const updateIncidentSchema = z.object({
  title: z.string().trim().min(4).max(140).optional(),
  description: z.string().trim().min(5).max(2000).optional(),
  severity: z.enum(INCIDENT_SEVERITIES).optional(),
  status: z.enum(INCIDENT_STATUSES).optional(),
  commander: z.string().trim().min(2).max(60).optional(),
  impactSummary: z.string().trim().max(500).optional(),
  rootCause: z.string().trim().max(1000).optional(),
  note: z.string().trim().max(500).optional(),
  author: z.string().trim().min(2).max(60).optional(),
});

export const addTimelineNoteSchema = z.object({
  author: z.string().trim().min(2, 'Author name is required').max(60),
  message: z.string().trim().min(2, 'Timeline message is required').max(500),
});

export const createDeploymentSchema = z.object({
  service: z.string().trim().min(1, 'Service ID is required'),
  version: z.string().trim().min(1, 'Version is required').max(40),
  commitSha: z
    .string()
    .trim()
    .regex(/^[a-fA-F0-9]{7,40}$/, 'Commit SHA must be 7-40 hex characters'),
  environment: z.enum(SERVICE_ENVIRONMENTS).default('production'),
  deployedBy: z.string().trim().min(2, 'Deployer name is required').max(60),
  status: z.enum(DEPLOYMENT_STATUSES).default('succeeded'),
  durationSeconds: z.coerce.number().min(1).max(86400).default(60),
  notes: z.string().trim().max(500).optional().default(''),
});
