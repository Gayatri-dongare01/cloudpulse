import { GitCommit, Plus, Trash2 } from 'lucide-react';
import { formatDateTime } from '../utils/formatters.js';
import { StatusBadge } from './StatusBadge.jsx';

export function DeploymentsView({
  deployments,
  filters,
  onFilterChange,
  onOpenCreate,
  onDelete,
}) {
  return (
    <div>
      <div className="toolbar">
        <select
          className="select"
          aria-label="Filter deployments by environment"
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
          aria-label="Filter deployments by status"
          value={filters.status}
          onChange={(e) => onFilterChange({ ...filters, status: e.target.value })}
        >
          <option value="">All statuses</option>
          <option value="succeeded">Succeeded</option>
          <option value="failed">Failed</option>
          <option value="rolled_back">Rolled Back</option>
        </select>

        <button className="btn btn-primary" style={{ marginLeft: 'auto' }} onClick={onOpenCreate}>
          <Plus size={15} /> Log Deployment
        </button>
      </div>

      <div className="card">
        {deployments.length === 0 ? (
          <div className="empty-state">No deployment records match these filters.</div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Service</th>
                  <th>Version & Commit</th>
                  <th>Environment</th>
                  <th>Deployed By</th>
                  <th>Status</th>
                  <th>Duration</th>
                  <th>Timestamp</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {deployments.map((dep) => (
                  <tr key={dep._id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{dep.service?.name || 'Removed Service'}</div>
                      {dep.notes && (
                        <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                          {dep.notes}
                        </div>
                      )}
                    </td>
                    <td>
                      <div className="mono" style={{ fontWeight: 600 }}>
                        {dep.version}
                      </div>
                      <div
                        className="mono"
                        style={{
                          fontSize: '12px',
                          color: 'var(--text-muted)',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px',
                        }}
                      >
                        <GitCommit size={12} /> {dep.commitSha.slice(0, 7)}
                      </div>
                    </td>
                    <td>
                      <span className="badge badge-neutral">{dep.environment}</span>
                    </td>
                    <td>{dep.deployedBy}</td>
                    <td>
                      <StatusBadge value={dep.status} />
                    </td>
                    <td className="mono">{dep.durationSeconds}s</td>
                    <td style={{ fontSize: '12.5px', color: 'var(--text-secondary)' }}>
                      {formatDateTime(dep.deployedAt)}
                    </td>
                    <td>
                      <button
                        className="btn btn-sm btn-danger"
                        title="Delete deployment"
                        onClick={() => onDelete(dep)}
                      >
                        <Trash2 size={13} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
