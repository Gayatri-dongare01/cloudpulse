import { Deployment } from '../models/Deployment.js';
import { Service } from '../models/Service.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendCreated, sendSuccess } from '../utils/apiResponse.js';

/**
 * GET /api/deployments
 */
export const listDeployments = asyncHandler(async (req, res) => {
  const { serviceId, environment, status } = req.query;
  const filter = {};

  if (serviceId) filter.service = serviceId;
  if (environment) filter.environment = environment;
  if (status) filter.status = status;

  const deployments = await Deployment.find(filter)
    .populate('service', 'name ownerTeam environment')
    .sort({ deployedAt: -1 })
    .limit(50)
    .lean();

  return sendSuccess(res, deployments, 'Deployments fetched successfully', 200, {
    total: deployments.length,
  });
});

/**
 * POST /api/deployments
 */
export const createDeployment = asyncHandler(async (req, res) => {
  const service = await Service.findById(req.body.service);
  if (!service) {
    throw new ApiError(404, 'Referenced service does not exist');
  }

  const deployment = await Deployment.create(req.body);
  const populated = await Deployment.findById(deployment._id).populate(
    'service',
    'name ownerTeam environment'
  );

  return sendCreated(res, populated, 'Deployment recorded successfully');
});

/**
 * DELETE /api/deployments/:id
 */
export const deleteDeployment = asyncHandler(async (req, res) => {
  const deployment = await Deployment.findByIdAndDelete(req.params.id);
  if (!deployment) {
    throw new ApiError(404, 'Deployment not found');
  }

  return sendSuccess(res, { id: deployment._id }, 'Deployment deleted successfully');
});
