import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  Clock,
  GitCommit,
  Server,
  ShieldCheck,
} from 'lucide-react';
import { formatRelativeTime } from '../utils/formatters.js';
import { StatusBadge } from './StatusBadge.jsx';

const SEVERITY_TONES = {
  'SEV-1': 'red',
  'SEV-2': 'amber',
  'SEV-3': 'sky',
  'SEV-4': 'green',
};

function MiniSparkline({ points, color }) {
  const max = Math.max(...points);
  const min = Math.min(...points);
  const range = max - min || 1;
  const coords = points
    .map((val, idx) => {
      const x = (idx / (points.length - 1)) * 68;
      const y = 24 - ((val - min) / range) * 18;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <svg width="70" height="28" viewBox="0 0 70 28" aria-hidden="true">
      <polyline
        fill="none"
        stroke={color}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={coords}
      />
    </svg>
  );
}

export function DashboardView({
  summary,
  loading,
  onNavigate,
  onSelectIncident,
  onOpenNewIncident,
}) {
  if (loading && !summary) {
    return <div className="card empty-state">Loading live CloudPulse telemetry...</div>;
  }

  const kpis = summary?.kpis || {
    totalServices: 0,
    operationalCount: 0,
    impactedCount: 0,
    activeIncidentCount: 0,
    avgUptime: 100,
    avgLatencyMs: 0,
    avgMttrMinutes: 0,
    resolvedIncidentCount: 0,
  };

  const severityCounts = summary?.severityCounts || {
    'SEV-1': 0,
    'SEV-2': 0,
    'SEV-3': 0,
    'SEV-4': 0,
  };

  const totalActiveSev = Math.max(
    1,
    Object.values(severityCounts).reduce((sum, count) => sum + count, 0)
  );

  return (
    <div>
      <div className="kpi-grid">
        <div className="card kpi-card tone-indigo">
          <div className="kpi-header">
            <span>Services Operational</span>
            <span className="kpi-icon-badge indigo">
              <Server size={16} />
            </span>
          </div>
          <div className="kpi-main-row">
            <p className="kpi-value">
              {kpis.operationalCount} / {kpis.totalServices}
            </p>
            <MiniSparkline points={[4, 4, 3, 4, 3, kpis.operationalCount || 2]} color="#818cf8" />
          </div>
          <span className="kpi-foot">
            {kpis.impactedCount > 0
              ? `${kpis.impactedCount} service(s) experiencing impact`
              : 'All tracked services healthy'}
          </span>
        </div>

        <div className="card kpi-card tone-rose">
          <div className="kpi-header">
            <span>Active Incidents</span>
            <span className="kpi-icon-badge rose">
              <AlertTriangle size={16} />
            </span>
          </div>
          <div className="kpi-main-row">
            <p className="kpi-value">{kpis.activeIncidentCount}</p>
            <MiniSparkline points={[1, 3, 2, 4, 2, kpis.activeIncidentCount || 1]} color="#f43f5e" />
          </div>
          <span className="kpi-foot">
            {kpis.resolvedIncidentCount} resolved incident(s) archived
          </span>
        </div>

        <div className="card kpi-card tone-emerald">
          <div className="kpi-header">
            <span>Fleet Uptime</span>
            <span className="kpi-icon-badge emerald">
              <ShieldCheck size={16} />
            </span>
          </div>
          <div className="kpi-main-row">
            <p className="kpi-value">{kpis.avgUptime}%</p>
            <MiniSparkline points={[99.4, 99.7, 99.5, 99.8, 99.6, kpis.avgUptime || 99.6]} color="#10b981" />
          </div>
          <span className="kpi-foot">Avg p50 latency: {kpis.avgLatencyMs} ms</span>
        </div>

        <div className="card kpi-card tone-amber">
          <div className="kpi-header">
            <span>Mean Time to Resolve</span>
            <span className="kpi-icon-badge amber">
              <Clock size={16} />
            </span>
          </div>
          <div className="kpi-main-row">
            <p className="kpi-value">{kpis.avgMttrMinutes}m</p>
            <MiniSparkline points={[34, 29, 25, 21, 19, kpis.avgMttrMinutes || 18]} color="#f59e0b" />
          </div>
          <span className="kpi-foot">Calculated from resolved incidents</span>
        </div>
      </div>

      <div className="severity-bars">
        {Object.entries(severityCounts).map(([sev, count]) => {
          const pct = count === 0 ? 0 : Math.max(12, Math.round((count / totalActiveSev) * 100));
          return (
            <div className="severity-pill-card" key={sev}>
              <div className="severity-pill-top">
                <StatusBadge value={sev} />
                <div className="severity-pill-count">{count}</div>
              </div>
              <div className="progress-track">
                <div
                  className={`progress-fill ${SEVERITY_TONES[sev] || 'sky'}`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      <div className="dashboard-grid">
        <section className="card">
          <div className="section-header">
            <h2 className="section-title">
              <Activity size={16} color="var(--accent)" /> Active Incident Queue
            </h2>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button className="btn btn-sm" onClick={() => onNavigate('incidents')}>
                View all <ArrowUpRight size={13} />
              </button>
              <button className="btn btn-sm btn-primary" onClick={onOpenNewIncident}>
                Report Incident
              </button>
            </div>
          </div>

          {summary?.activeIncidents?.length ? (
            <div className="incident-list">
              {summary.activeIncidents.map((inc) => (
                <div
                  key={inc._id}
                  className={`incident-row sev-${inc.severity}`}
                  onClick={() => onSelectIncident(inc._id)}
                >
                  <div>
                    <div className="incident-meta">
                      <span className="mono" style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                        {inc.incidentKey}
                      </span>
                      <StatusBadge value={inc.severity} withDot={false} />
                      <StatusBadge value={inc.status} />
                    </div>
                    <p className="incident-title">{inc.title}</p>
                    <p className="incident-sub">
                      {inc.service?.name || 'Unknown service'} • Commander: {inc.commander} •{' '}
                      {formatRelativeTime(inc.createdAt)}
                    </p>
                  </div>
                  <ArrowUpRight size={16} color="var(--text-muted)" />
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              No active incidents right now. All systems are running smoothly.
            </div>
          )}
        </section>

        <section className="card">
          <div className="section-header">
            <h2 className="section-title">
              <GitCommit size={16} color="var(--sky)" /> Recent Deployments
            </h2>
            <button className="btn btn-sm" onClick={() => onNavigate('deployments')}>
              View log <ArrowUpRight size={13} />
            </button>
          </div>

          {summary?.recentDeployments?.length ? (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Service</th>
                    <th>Release</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {summary.recentDeployments.map((dep) => (
                    <tr key={dep._id}>
                      <td>
                        <div style={{ fontWeight: 600 }}>{dep.service?.name || '—'}</div>
                        <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                          {dep.deployedBy} • {formatRelativeTime(dep.deployedAt)}
                        </div>
                      </td>
                      <td>
                        <div className="mono" style={{ fontSize: '12.5px', fontWeight: 600 }}>
                          {dep.version}
                        </div>
                        <span className="commit-pill mono" style={{ marginTop: '4px' }}>
                          <GitCommit size={11} /> {dep.commitSha.slice(0, 7)}
                        </span>
                      </td>
                      <td>
                        <StatusBadge value={dep.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="empty-state">No deployments logged yet.</div>
          )}
        </section>
      </div>
    </div>
  );
}
