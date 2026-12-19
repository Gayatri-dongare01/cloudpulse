import { useEffect, useState } from 'react';
import { MessageSquarePlus, Plus, Search, Trash2 } from 'lucide-react';
import { formatDateTime, formatRelativeTime } from '../utils/formatters.js';
import { StatusBadge } from './StatusBadge.jsx';

export function IncidentsView({
  incidents,
  selectedId,
  onSelect,
  filters,
  onFilterChange,
  onOpenCreate,
  onUpdateIncident,
  onAddNote,
  onDeleteIncident,
}) {
  const selected = incidents.find((i) => i._id === selectedId) || incidents[0] || null;
  const [noteAuthor, setNoteAuthor] = useState('Gayatri Dongare');
  const [noteText, setNoteText] = useState('');
  const [rootCauseDraft, setRootCauseDraft] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setRootCauseDraft(selected?.rootCause || '');
  }, [selected?._id, selected?.rootCause]);

  async function handleAddNote(e) {
    e.preventDefault();
    if (!selected || !noteText.trim()) return;
    setSubmitting(true);
    try {
      await onAddNote(selected._id, {
        author: noteAuthor.trim() || 'On-Call SRE',
        message: noteText.trim(),
      });
      setNoteText('');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSaveRootCause() {
    if (!selected) return;
    setSubmitting(true);
    try {
      await onUpdateIncident(selected._id, { rootCause: rootCauseDraft });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <div className="toolbar">
        <div className="search-box">
          <Search size={15} />
          <input
            className="input"
            type="text"
            placeholder="Search by incident key (INC-...), title, or commander..."
            value={filters.search}
            onChange={(e) => onFilterChange({ ...filters, search: e.target.value })}
          />
        </div>

        <select
          className="select"
          aria-label="Filter by incident status"
          value={filters.status}
          onChange={(e) => onFilterChange({ ...filters, status: e.target.value })}
        >
          <option value="">All statuses</option>
          <option value="active">Active (Unresolved)</option>
          <option value="open">Open</option>
          <option value="investigating">Investigating</option>
          <option value="mitigated">Mitigated</option>
          <option value="resolved">Resolved</option>
        </select>

        <select
          className="select"
          aria-label="Filter by incident severity"
          value={filters.severity}
          onChange={(e) => onFilterChange({ ...filters, severity: e.target.value })}
        >
          <option value="">All severities</option>
          <option value="SEV-1">SEV-1 (Critical)</option>
          <option value="SEV-2">SEV-2 (High)</option>
          <option value="SEV-3">SEV-3 (Medium)</option>
          <option value="SEV-4">SEV-4 (Low)</option>
        </select>

        <button className="btn btn-primary" onClick={onOpenCreate}>
          <Plus size={15} /> Report Incident
        </button>
      </div>

      {incidents.length === 0 ? (
        <div className="card empty-state">
          No incidents found for the selected filters.
        </div>
      ) : (
        <div className="incidents-split">
          <div className="incident-list">
            {incidents.map((inc) => (
              <div
                key={inc._id}
                className={`incident-row sev-${inc.severity} ${selected?._id === inc._id ? 'selected' : ''}`}
                onClick={() => onSelect(inc._id)}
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
                    {inc.service?.name || 'Service removed'} • {inc.commander} •{' '}
                    {formatRelativeTime(inc.createdAt)}
                    {inc.mttrMinutes ? ` • MTTR ${inc.mttrMinutes}m` : ''}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {selected && (
            <aside className="card">
              <div className="section-header">
                <div>
                  <span className="mono" style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                    {selected.incidentKey} • Opened {formatDateTime(selected.createdAt)}
                  </span>
                  <h2 style={{ margin: '4px 0 0', fontSize: '17px' }}>{selected.title}</h2>
                </div>
                <button
                  className="btn btn-sm btn-danger"
                  title="Delete incident"
                  onClick={() => onDeleteIncident(selected)}
                >
                  <Trash2 size={14} />
                </button>
              </div>

              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '14px' }}>
                <StatusBadge value={selected.severity} withDot={false} />
                <StatusBadge value={selected.status} />
                <span className="badge badge-neutral">
                  Service: {selected.service?.name || '—'}
                </span>
                {selected.mttrMinutes !== null && selected.mttrMinutes !== undefined && (
                  <span className="badge badge-green">MTTR: {selected.mttrMinutes}m</span>
                )}
              </div>

              <p style={{ fontSize: '13.5px', color: 'var(--text-secondary)', marginTop: 0 }}>
                {selected.description}
              </p>

              {selected.impactSummary && (
                <div
                  style={{
                    padding: '10px 12px',
                    borderRadius: '10px',
                    background: 'var(--bg-surface-elevated)',
                    border: '1px solid var(--border-subtle)',
                    marginBottom: '14px',
                    fontSize: '13px',
                  }}
                >
                  <strong>Customer Impact:</strong> {selected.impactSummary}
                </div>
              )}

              <div className="field" style={{ marginBottom: '14px' }}>
                <label htmlFor="incident-status-select">Workflow Status</label>
                <select
                  id="incident-status-select"
                  className="select"
                  value={selected.status}
                  onChange={(e) =>
                    onUpdateIncident(selected._id, {
                      status: e.target.value,
                      author: noteAuthor || selected.commander,
                    })
                  }
                >
                  <option value="open">Open</option>
                  <option value="investigating">Investigating</option>
                  <option value="mitigated">Mitigated</option>
                  <option value="resolved">Resolved (computes MTTR & restores service)</option>
                </select>
              </div>

              <div className="field" style={{ marginBottom: '16px' }}>
                <label htmlFor="root-cause-input">Root Cause / Postmortem Summary</label>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <input
                    id="root-cause-input"
                    className="input"
                    type="text"
                    placeholder="Document root cause once identified..."
                    value={rootCauseDraft}
                    onChange={(e) => setRootCauseDraft(e.target.value)}
                  />
                  <button
                    className="btn btn-sm"
                    type="button"
                    disabled={submitting}
                    onClick={handleSaveRootCause}
                  >
                    Save
                  </button>
                </div>
              </div>

              <div>
                <h3 style={{ margin: '0 0 8px', fontSize: '14px' }}>Investigation Timeline</h3>
                <form
                  onSubmit={handleAddNote}
                  style={{ display: 'grid', gap: '8px', marginBottom: '12px' }}
                >
                  <div className="form-row-2">
                    <input
                      className="input"
                      type="text"
                      placeholder="Author"
                      value={noteAuthor}
                      onChange={(e) => setNoteAuthor(e.target.value)}
                      required
                    />
                    <button className="btn btn-primary" type="submit" disabled={submitting}>
                      <MessageSquarePlus size={14} /> Post Update
                    </button>
                  </div>
                  <input
                    className="input"
                    type="text"
                    placeholder="Add investigation or mitigation note..."
                    value={noteText}
                    onChange={(e) => setNoteText(e.target.value)}
                    required
                  />
                </form>

                <div className="timeline">
                  {[...(selected.timeline || [])].reverse().map((entry, idx) => (
                    <div className="timeline-item" key={entry._id || idx}>
                      <div className="timeline-head">
                        <span>
                          <strong>{entry.author}</strong> • {entry.statusAtTime}
                        </span>
                        <span>{formatDateTime(entry.createdAt)}</span>
                      </div>
                      <div style={{ fontSize: '13px' }}>{entry.message}</div>
                    </div>
                  ))}
                </div>
              </div>
            </aside>
          )}
        </div>
      )}
    </div>
  );
}
