import { Incident } from '../models/Incident.js';
import { Service } from '../models/Service.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendCreated, sendSuccess } from '../utils/apiResponse.js';
import { syncServiceStatusFromIncidents } from '../utils/serviceHealth.js';

/**
 * GET /api/incidents
 * Filterable by status, severity, serviceId, or text search.
 */
export const listIncidents = asyncHandler(async (req, res) => {
  const { status, severity, serviceId, search } = req.query;
  const filter = {};

  if (status) {
    filter.status = status === 'active' ? { $ne: 'resolved' } : status;
  }
  if (severity) filter.severity = severity;
  if (serviceId) filter.service = serviceId;
  if (search) {
    const regex = new RegExp(String(search).trim(), 'i');
    filter.$or = [{ title: regex }, { incidentKey: regex }, { commander: regex }];
  }

  const incidents = await Incident.find(filter)
    .populate('service', 'name environment status ownerTeam')
    .sort({ createdAt: -1 })
    .lean();

  return sendSuccess(res, incidents, 'Incidents fetched successfully', 200, {
    total: incidents.length,
  });
});

/**
 * GET /api/incidents/:id
 */
export const getIncidentById = asyncHandler(async (req, res) => {
  const incident = await Incident.findById(req.params.id)
    .populate('service', 'name environment status ownerTeam region')
    .lean();

  if (!incident) {
    throw new ApiError(404, 'Incident not found');
  }

  return sendSuccess(res, incident);
});

/**
 * POST /api/incidents
 */
export const createIncident = asyncHandler(async (req, res) => {
  const service = await Service.findById(req.body.service);
  if (!service) {
    throw new ApiError(404, 'Referenced service does not exist');
  }

  const incident = await Incident.create({
    ...req.body,
    status: 'open',
    timeline: [
      {
        author: req.body.commander || 'On-Call SRE',
        message: `Incident opened (${req.body.severity}) against ${service.name}.`,
        statusAtTime: 'open',
      },
    ],
  });

  await syncServiceStatusFromIncidents(service._id);

  const populated = await Incident.findById(incident._id).populate(
    'service',
    'name environment status ownerTeam'
  );

  return sendCreated(res, populated, 'Incident created successfully');
});

/**
 * PATCH /api/incidents/:id
 * Handles lifecycle updates, automatic MTTR computation, timeline audit notes,
 * and service health resynchronization.
 */
export const updateIncident = asyncHandler(async (req, res) => {
  const incident = await Incident.findById(req.params.id);
  if (!incident) {
    throw new ApiError(404, 'Incident not found');
  }

  const previousStatus = incident.status;
  const { title, description, severity, status, commander, impactSummary, rootCause, note, author } =
    req.body;

  if (title !== undefined) incident.title = title;
  if (description !== undefined) incident.description = description;
  if (severity !== undefined) incident.severity = severity;
  if (commander !== undefined) incident.commander = commander;
  if (impactSummary !== undefined) incident.impactSummary = impactSummary;
  if (rootCause !== undefined) incident.rootCause = rootCause;

  if (status !== undefined && status !== previousStatus) {
    incident.status = status;

    if (status === 'resolved') {
      const resolvedAt = new Date();
      incident.resolvedAt = resolvedAt;
      incident.mttrMinutes = Math.max(
        1,
        Math.round((resolvedAt.getTime() - incident.createdAt.getTime()) / 60000)
      );
    } else if (previousStatus === 'resolved') {
      // Re-opened incident clears previous resolution metadata
      incident.resolvedAt = null;
      incident.mttrMinutes = null;
    }

    incident.timeline.push({
      author: author || incident.commander || 'On-Call SRE',
      message: note || `Status transitioned from ${previousStatus} to ${status}.`,
      statusAtTime: status,
    });
  } else if (note) {
    incident.timeline.push({
      author: author || incident.commander || 'On-Call SRE',
      message: note,
      statusAtTime: incident.status,
    });
  }

  await incident.save();
  await syncServiceStatusFromIncidents(incident.service);

  const populated = await Incident.findById(incident._id).populate(
    'service',
    'name environment status ownerTeam'
  );

  return sendSuccess(res, populated, 'Incident updated successfully');
});

/**
 * POST /api/incidents/:id/timeline
 */
export const addIncidentTimelineNote = asyncHandler(async (req, res) => {
  const incident = await Incident.findById(req.params.id);
  if (!incident) {
    throw new ApiError(404, 'Incident not found');
  }

  incident.timeline.push({
    author: req.body.author,
    message: req.body.message,
    statusAtTime: incident.status,
  });

  await incident.save();

  const populated = await Incident.findById(incident._id).populate(
    'service',
    'name environment status ownerTeam'
  );

  return sendCreated(res, populated, 'Timeline note added');
});

/**
 * DELETE /api/incidents/:id
 */
export const deleteIncident = asyncHandler(async (req, res) => {
  const incident = await Incident.findByIdAndDelete(req.params.id);
  if (!incident) {
    throw new ApiError(404, 'Incident not found');
  }

  await syncServiceStatusFromIncidents(incident.service);
  return sendSuccess(res, { id: incident._id }, 'Incident deleted successfully');
});
