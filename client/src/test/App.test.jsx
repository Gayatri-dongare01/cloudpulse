import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import App from '../App.jsx';

const mockSummary = {
  kpis: {
    totalServices: 2,
    operationalCount: 1,
    impactedCount: 1,
    activeIncidentCount: 1,
    avgUptime: 99.7,
    avgLatencyMs: 64,
    avgMttrMinutes: 18,
    resolvedIncidentCount: 1,
  },
  severityCounts: { 'SEV-1': 1, 'SEV-2': 0, 'SEV-3': 0, 'SEV-4': 0 },
  activeIncidents: [
    {
      _id: 'inc-1',
      incidentKey: 'INC-1042',
      title: 'Telemetry ingestion lag',
      severity: 'SEV-1',
      status: 'investigating',
      commander: 'Gayatri Dongare',
      service: { _id: 'svc-1', name: 'Telemetry Collector', environment: 'production' },
      createdAt: new Date().toISOString(),
      timeline: [],
    },
  ],
  recentDeployments: [
    {
      _id: 'dep-1',
      version: 'v2.4.0',
      commitSha: '9f3c21a',
      deployedBy: 'Gayatri Dongare',
      status: 'succeeded',
      deployedAt: new Date().toISOString(),
      service: { _id: 'svc-1', name: 'Telemetry Collector' },
    },
  ],
};

const mockServices = [
  {
    _id: 'svc-1',
    name: 'Telemetry Collector',
    description: 'Collects cluster metrics',
    environment: 'production',
    region: 'us-east-1',
    ownerTeam: 'Observability SRE',
    status: 'outage',
    slaTarget: 99.9,
    uptimePercent: 99.2,
    latencyMs: 120,
    activeIncidentCount: 1,
  },
];

function createFetchMock() {
  return vi.fn((url) => {
    const u = String(url);
    let data = [];
    if (u.includes('/dashboard/summary')) data = mockSummary;
    else if (u.includes('/services')) data = mockServices;
    else if (u.includes('/incidents')) data = mockSummary.activeIncidents;
    else if (u.includes('/deployments')) data = mockSummary.recentDeployments;

    return Promise.resolve({
      ok: true,
      status: 200,
      json: () => Promise.resolve({ success: true, data }),
    });
  });
}

describe('CloudPulse App', () => {
  it('renders dashboard KPIs, active incidents, and recent deployments', async () => {
    vi.stubGlobal('fetch', createFetchMock());
    render(<App />);

    expect(await screen.findByText('Operations Overview')).toBeInTheDocument();
    expect(await screen.findByText('1 / 2')).toBeInTheDocument();
    expect(await screen.findByText('Telemetry ingestion lag')).toBeInTheDocument();
    expect(await screen.findByText('v2.4.0')).toBeInTheDocument();
  });

  it('switches to Services tab and displays registered services', async () => {
    vi.stubGlobal('fetch', createFetchMock());
    render(<App />);

    await screen.findByText('Operations Overview');
    fireEvent.click(screen.getByRole('button', { name: /services/i }));

    expect(await screen.findByText('Service Catalog')).toBeInTheDocument();
    expect(await screen.findByText('Observability SRE')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /register service/i })).toBeInTheDocument();
  });
});
