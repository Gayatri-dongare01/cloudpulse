import { Edit3, Plus, Search, Trash2 } from 'lucide-react';
import { StatusBadge } from './StatusBadge.jsx';

export function ServicesView({
  services,
  filters,
  onFilterChange,
  onOpenCreate,
  onOpenEdit,
  onDelete,
  onQuickStatusChange,
}) {
  return (
    <div>
      <div className="toolbar">
        <div className="search-box">
          <Search size={15} />
          <input
            className="input"
            type="text"
            placeholder="Search services, descriptions, or owner teams..."
            value={filters.search}
            onChange={(e) => onFilterChange({ ...filters, search: e.target.value })}
          />
        </div>

        <select
          className="select"
          aria-label="Filter by environment"
          value={filters.environment}
          onChange={(e) => onFilterChange({ ...filters, environment: e.target.value })}
        >
          <option value="">All environments</option>
          <option value="production">Production</option>
          <option value="staging">Staging</option>
          <option value="development">Development</option>
        </select>

        <select
          className="select"
          aria-label="Filter by status"
          value={filters.status}
          onChange={(e) => onFilterChange({ ...filters, status: e.target.value })}
        >
          <option value="">All statuses</option>
          <option value="operational">Operational</option>
          <option value="degraded">Degraded</option>
          <option value="outage">Outage</option>
          <option value="maintenance">Maintenance</option>
        </select>

        <button className="btn btn-primary" onClick={onOpenCreate}>
          <Plus size={15} /> Register Service
        </button>
      </div>

      {services.length === 0 ? (
        <div className="card empty-state">
          No services match your current filters. Try clearing filters or register a new service.
        </div>
      ) : (
        <div className="service-grid">
          {services.map((service) => {
            const meetsSla = Number(service.uptimePercent) >= Number(service.slaTarget);
            return (
              <article className={`card service-card status-${service.status}`} key={service._id}>
                <div>
                  <div className="service-card-top">
                    <div>
                      <h3 className="service-name">{service.name}</h3>
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px',
                          marginTop: '6px',
                          flexWrap: 'wrap',
                        }}
                      >
                        <StatusBadge value={service.status} />
                        <span className="badge badge-neutral">{service.environment}</span>
                        <span className="badge badge-neutral mono">{service.region}</span>
                      </div>
                    </div>
                  </div>
                  <p className="service-desc">{service.description}</p>
                </div>

                <div>
                  <div className="metrics-row">
                    <div className="metric-cell">
                      <label>Uptime</label>
                      <span>{service.uptimePercent}%</span>
                    </div>
                    <div className="metric-cell">
                      <label>SLA Target</label>
                      <span>{service.slaTarget}%</span>
                    </div>
                    <div className="metric-cell">
                      <label>Latency</label>
                      <span>{service.latencyMs} ms</span>
                    </div>
                  </div>
                  <div className="progress-track" title={`SLA ${service.uptimePercent}% / ${service.slaTarget}%`}>
                    <div
                      className={`progress-fill ${meetsSla ? 'green' : 'amber'}`}
                      style={{ width: `${Math.min(100, Math.max(0, Number(service.uptimePercent)))}%` }}
                    />
                  </div>
                </div>

              <div className="service-footer">
                <div>
                  <strong>{service.ownerTeam}</strong>
                  {service.activeIncidentCount > 0 && (
                    <span style={{ color: 'var(--red)', marginLeft: '8px', fontWeight: 600 }}>
                      • {service.activeIncidentCount} active incident(s)
                    </span>
                  )}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <select
                    className="select"
                    style={{ padding: '4px 8px', fontSize: '12px' }}
                    aria-label={`Change status for ${service.name}`}
                    value={service.status}
                    onChange={(e) => onQuickStatusChange(service._id, e.target.value)}
                  >
                    <option value="operational">operational</option>
                    <option value="degraded">degraded</option>
                    <option value="outage">outage</option>
                    <option value="maintenance">maintenance</option>
                  </select>
                  <button
                    className="btn btn-sm"
                    title="Edit service"
                    onClick={() => onOpenEdit(service)}
                  >
                    <Edit3 size={13} />
                  </button>
                  <button
                    className="btn btn-sm btn-danger"
                    title="Delete service"
                    onClick={() => onDelete(service)}
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
