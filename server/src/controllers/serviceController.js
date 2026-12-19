import { Service } from '../models/Service.js';
import { Incident } from '../models/Incident.js';
import { Deployment } from '../models/Deployment.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendCreated, sendSuccess } from '../utils/apiResponse.js';

/**
 * GET /api/services
 * Supports filtering by environment, status, and text search.
 */
export const listServices = asyncHandler(async (req, res) => {
  const { environment, status, search } = req.query;
  const filter = {};

  if (environment) filter.environment = environment;
  if (status) filter.status = status;
  if (search) {
    const regex = new RegExp(String(search).trim(), 'i');
    filter.$or = [{ name: regex }, { description: regex }, { ownerTeam: regex }];
  }

  const services = await Service.find(filter).sort({ createdAt: -1 }).lean();

  // Attach active incident counts in one aggregation query instead of N+1 queries.
  const activeCounts = await Incident.aggregate([
    { $match: { status: { $ne: 'resolved' } } },
    { $group: { _id: '$service', count: { $sum: 1 } } },
  ]);

  const countMap = new Map(activeCounts.map((item) => [String(item._id), item.count]));
  const enriched = services.map((service) => ({
    ...service,
    activeIncidentCount: countMap.get(String(service._id)) || 0,
  }));

  return sendSuccess(res, enriched, 'Services fetched successfully', 200, {
    total: enriched.length,
  });
});

/**
 * GET /api/services/:id
 */
export const getServiceById = asyncHandler(async (req, res) => {
  const service = await Service.findById(req.params.id).lean();
  if (!service) {
    throw new ApiError(404, 'Service not found');
  }

  const [incidents, deployments] = await Promise.all([
    Incident.find({ service: service._id }).sort({ createdAt: -1 }).limit(10).lean(),
    Deployment.find({ service: service._id }).sort({ deployedAt: -1 }).limit(10).lean(),
  ]);

  return sendSuccess(res, { ...service, incidents, deployments });
});

/**
 * POST /api/services
 */
export const createService = asyncHandler(async (req, res) => {
  const service = await Service.create(req.body);
  return sendCreated(res, service, 'Service created successfully');
});

/**
 * PATCH /api/services/:id
 */
export const updateService = asyncHandler(async (req, res) => {
  const service = await Service.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  if (!service) {
    throw new ApiError(404, 'Service not found');
  }

  return sendSuccess(res, service, 'Service updated successfully');
});

/**
 * DELETE /api/services/:id
 * Prevents orphaned incidents/deployments by cleaning up linked records.
 */
export const deleteService = asyncHandler(async (req, res) => {
  const service = await Service.findByIdAndDelete(req.params.id);
  if (!service) {
    throw new ApiError(404, 'Service not found');
  }

  await Promise.all([
    Incident.deleteMany({ service: service._id }),
    Deployment.deleteMany({ service: service._id }),
  ]);

  return sendSuccess(res, { id: service._id }, 'Service and linked records deleted');
});
