import { Service } from '../models/Service.js';
import { Incident } from '../models/Incident.js';
import { Deployment } from '../models/Deployment.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';

/**
 * GET /api/dashboard/summary
 * Aggregates operational KPIs across services, incidents, and deployments.
 */
export const getDashboardSummary = asyncHandler(async (_req, res) => {
  const [services, activeIncidents, resolvedStats, severityBreakdown, recentDeployments] =
    await Promise.all([
      Service.find().select('status uptimePercent latencyMs environment').lean(),
      Incident.find({ status: { $ne: 'resolved' } })
        .populate('service', 'name environment status')
        .sort({ createdAt: -1 })
        .limit(6)
        .lean(),
      Incident.aggregate([
        { $match: { status: 'resolved', mttrMinutes: { $ne: null } } },
        {
          $group: {
            _id: null,
            avgMttrMinutes: { $avg: '$mttrMinutes' },
            resolvedCount: { $sum: 1 },
          },
        },
      ]),
      Incident.aggregate([
        { $match: { status: { $ne: 'resolved' } } },
        { $group: { _id: '$severity', count: { $sum: 1 } } },
      ]),
      Deployment.find()
        .populate('service', 'name environment')
        .sort({ deployedAt: -1 })
        .limit(5)
        .lean(),
    ]);

  const totalServices = services.length;
  const operationalCount = services.filter((s) => s.status === 'operational').length;
  const impactedCount = services.filter(
    (s) => s.status === 'degraded' || s.status === 'outage'
  ).length;

  const avgUptime =
    totalServices > 0
      ? Number(
          (services.reduce((acc, s) => acc + (s.uptimePercent ?? 100), 0) / totalServices).toFixed(2)
        )
      : 100;

  const avgLatencyMs =
    totalServices > 0
      ? Math.round(services.reduce((acc, s) => acc + (s.latencyMs ?? 0), 0) / totalServices)
      : 0;

  const severityCounts = {
    'SEV-1': 0,
    'SEV-2': 0,
    'SEV-3': 0,
    'SEV-4': 0,
  };
  for (const item of severityBreakdown) {
    if (Object.hasOwn(severityCounts, item._id)) {
      severityCounts[item._id] = item.count;
    }
  }

  return sendSuccess(res, {
    kpis: {
      totalServices,
      operationalCount,
      impactedCount,
      activeIncidentCount: activeIncidents.length,
      avgUptime,
      avgLatencyMs,
      avgMttrMinutes: resolvedStats[0] ? Math.round(resolvedStats[0].avgMttrMinutes) : 0,
      resolvedIncidentCount: resolvedStats[0]?.resolvedCount || 0,
    },
    severityCounts,
    activeIncidents,
    recentDeployments,
  });
});
