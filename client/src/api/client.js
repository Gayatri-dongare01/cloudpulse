const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api';

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  const payload = await response.json().catch(() => ({
    success: false,
    message: 'Unexpected non-JSON response from server',
  }));

  if (!response.ok || payload.success === false) {
    const detailText = Array.isArray(payload.details)
      ? payload.details.map((d) => `${d.field}: ${d.message}`).join(' | ')
      : '';
    const err = new Error(detailText || payload.message || 'API request failed');
    err.status = response.status;
    err.details = payload.details || null;
    throw err;
  }

  return payload;
}

export const api = {
  // Dashboard
  getDashboardSummary: () => request('/dashboard/summary'),

  // Services
  getServices: (params = {}) => {
    const query = new URLSearchParams(
      Object.entries(params).filter(([, v]) => v !== undefined && v !== '')
    ).toString();
    return request(`/services${query ? `?${query}` : ''}`);
  },
  createService: (body) =>
    request('/services', { method: 'POST', body: JSON.stringify(body) }),
  updateService: (id, body) =>
    request(`/services/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  deleteService: (id) => request(`/services/${id}`, { method: 'DELETE' }),

  // Incidents
  getIncidents: (params = {}) => {
    const query = new URLSearchParams(
      Object.entries(params).filter(([, v]) => v !== undefined && v !== '')
    ).toString();
    return request(`/incidents${query ? `?${query}` : ''}`);
  },
  createIncident: (body) =>
    request('/incidents', { method: 'POST', body: JSON.stringify(body) }),
  updateIncident: (id, body) =>
    request(`/incidents/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  addTimelineNote: (id, body) =>
    request(`/incidents/${id}/timeline`, { method: 'POST', body: JSON.stringify(body) }),
  deleteIncident: (id) => request(`/incidents/${id}`, { method: 'DELETE' }),

  // Deployments
  getDeployments: (params = {}) => {
    const query = new URLSearchParams(
      Object.entries(params).filter(([, v]) => v !== undefined && v !== '')
    ).toString();
    return request(`/deployments${query ? `?${query}` : ''}`);
  },
  createDeployment: (body) =>
    request('/deployments', { method: 'POST', body: JSON.stringify(body) }),
  deleteDeployment: (id) => request(`/deployments/${id}`, { method: 'DELETE' }),
};
