import { Incident } from '../models/Incident.js';
import { Service } from '../models/Service.js';

/**
 * Recomputes a service's status based on its active (unresolved) incidents.
 * Services intentionally placed in "maintenance" are left untouched.
 *
 * @param {string | import('mongoose').Types.ObjectId} serviceId
 */
export async function syncServiceStatusFromIncidents(serviceId) {
  const service = await Service.findById(serviceId);
  if (!service || service.status === 'maintenance') {
    return service;
  }

  const activeIncidents = await Incident.find({
    service: serviceId,
    status: { $ne: 'resolved' },
  }).select('severity status');

  let nextStatus = 'operational';
  if (activeIncidents.some((inc) => inc.severity === 'SEV-1' && inc.status !== 'mitigated')) {
    nextStatus = 'outage';
  } else if (
    activeIncidents.some((inc) => inc.severity === 'SEV-1' || inc.severity === 'SEV-2')
  ) {
    nextStatus = 'degraded';
  }

  if (service.status !== nextStatus) {
    service.status = nextStatus;
    await service.save();
  }

  return service;
}
