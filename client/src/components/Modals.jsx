import { useState } from 'react';
import { X } from 'lucide-react';

function ModalFrame({ title, onClose, children }) {
  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label={title}>
      <div className="modal-card">
        <div className="section-header" style={{ marginBottom: '16px' }}>
          <h2 style={{ margin: 0, fontSize: '18px' }}>{title}</h2>
          <button className="btn btn-sm" onClick={onClose} aria-label="Close modal">
            <X size={15} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function ServiceFormModal({ initialService, onClose, onSubmit }) {
  const isEditing = Boolean(initialService);
  const [form, setForm] = useState({
    name: initialService?.name || '',
    description: initialService?.description || '',
    environment: initialService?.environment || 'production',
    region: initialService?.region || 'ap-south-1',
    ownerTeam: initialService?.ownerTeam || '',
    status: initialService?.status || 'operational',
    slaTarget: initialService?.slaTarget ?? 99.9,
    uptimePercent: initialService?.uptimePercent ?? 99.95,
    latencyMs: initialService?.latencyMs ?? 45,
  });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      await onSubmit({
        ...form,
        slaTarget: Number(form.slaTarget),
        uptimePercent: Number(form.uptimePercent),
        latencyMs: Number(form.latencyMs),
      });
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <ModalFrame title={isEditing ? 'Edit Cloud Service' : 'Register Cloud Service'} onClose={onClose}>
      {error && <div className="error-banner">{error}</div>}
      <form className="form-grid" onSubmit={handleSubmit}>
        <div className="field">
          <label htmlFor="svc-name">Service Name</label>
          <input
            id="svc-name"
            className="input"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="e.g. Payment Gateway API"
            required
          />
        </div>

        <div className="field">
          <label htmlFor="svc-desc">Description</label>
          <textarea
            id="svc-desc"
            className="textarea"
            rows={2}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="What does this microservice handle?"
            required
          />
        </div>

        <div className="form-row-2">
          <div className="field">
            <label htmlFor="svc-team">Owner Team</label>
            <input
              id="svc-team"
              className="input"
              value={form.ownerTeam}
              onChange={(e) => setForm({ ...form, ownerTeam: e.target.value })}
              placeholder="e.g. Platform SRE"
              required
            />
          </div>
          <div className="field">
            <label htmlFor="svc-region">Region</label>
            <input
              id="svc-region"
              className="input"
              value={form.region}
              onChange={(e) => setForm({ ...form, region: e.target.value })}
              required
            />
          </div>
        </div>

        <div className="form-row-2">
          <div className="field">
            <label htmlFor="svc-env">Environment</label>
            <select
              id="svc-env"
              className="select"
              value={form.environment}
              onChange={(e) => setForm({ ...form, environment: e.target.value })}
            >
              <option value="production">production</option>
              <option value="staging">staging</option>
              <option value="development">development</option>
            </select>
          </div>
          <div className="field">
            <label htmlFor="svc-status">Health Status</label>
            <select
              id="svc-status"
              className="select"
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
            >
              <option value="operational">operational</option>
              <option value="degraded">degraded</option>
              <option value="outage">outage</option>
              <option value="maintenance">maintenance</option>
            </select>
          </div>
        </div>

        <div className="form-row-2">
          <div className="field">
            <label htmlFor="svc-uptime">Uptime (%)</label>
            <input
              id="svc-uptime"
              className="input"
              type="number"
              step="0.01"
              min="0"
              max="100"
              value={form.uptimePercent}
              onChange={(e) => setForm({ ...form, uptimePercent: e.target.value })}
            />
          </div>
          <div className="field">
            <label htmlFor="svc-latency">Latency (ms)</label>
            <input
              id="svc-latency"
              className="input"
              type="number"
              min="0"
              value={form.latencyMs}
              onChange={(e) => setForm({ ...form, latencyMs: e.target.value })}
            />
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '6px' }}>
          <button className="btn" type="button" onClick={onClose}>
            Cancel
          </button>
          <button className="btn btn-primary" type="submit" disabled={saving}>
            {saving ? 'Saving...' : isEditing ? 'Update Service' : 'Create Service'}
          </button>
        </div>
      </form>
    </ModalFrame>
  );
}

export function IncidentFormModal({ services, onClose, onSubmit }) {
  const [form, setForm] = useState({
    title: '',
    description: '',
    service: services[0]?._id || '',
    severity: 'SEV-2',
    commander: 'Gayatri Dongare',
    impactSummary: '',
  });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      await onSubmit(form);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <ModalFrame title="Report New Incident" onClose={onClose}>
      {error && <div className="error-banner">{error}</div>}
      <form className="form-grid" onSubmit={handleSubmit}>
        <div className="field">
          <label htmlFor="inc-title">Incident Title</label>
          <input
            id="inc-title"
            className="input"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="e.g. Elevated 502 errors on API Gateway"
            required
          />
        </div>

        <div className="form-row-2">
          <div className="field">
            <label htmlFor="inc-service">Affected Service</label>
            <select
              id="inc-service"
              className="select"
              value={form.service}
              onChange={(e) => setForm({ ...form, service: e.target.value })}
              required
            >
              {services.map((s) => (
                <option key={s._id} value={s._id}>
                  {s.name} ({s.environment})
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="inc-severity">Severity</label>
            <select
              id="inc-severity"
              className="select"
              value={form.severity}
              onChange={(e) => setForm({ ...form, severity: e.target.value })}
            >
              <option value="SEV-1">SEV-1 (Critical Outage)</option>
              <option value="SEV-2">SEV-2 (Degraded Performance)</option>
              <option value="SEV-3">SEV-3 (Minor Issue)</option>
              <option value="SEV-4">SEV-4 (Low / Cosmetic)</option>
            </select>
          </div>
        </div>

        <div className="field">
          <label htmlFor="inc-commander">Incident Commander</label>
          <input
            id="inc-commander"
            className="input"
            value={form.commander}
            onChange={(e) => setForm({ ...form, commander: e.target.value })}
            required
          />
        </div>

        <div className="field">
          <label htmlFor="inc-desc">Technical Description</label>
          <textarea
            id="inc-desc"
            className="textarea"
            rows={3}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Symptoms, error rates, affected cluster/region..."
            required
          />
        </div>

        <div className="field">
          <label htmlFor="inc-impact">Customer Impact (Optional)</label>
          <input
            id="inc-impact"
            className="input"
            value={form.impactSummary}
            onChange={(e) => setForm({ ...form, impactSummary: e.target.value })}
            placeholder="e.g. 5% of EU requests returning HTTP 502"
          />
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '6px' }}>
          <button className="btn" type="button" onClick={onClose}>
            Cancel
          </button>
          <button className="btn btn-primary" type="submit" disabled={saving || !services.length}>
            {saving ? 'Submitting...' : 'Open Incident'}
          </button>
        </div>
      </form>
    </ModalFrame>
  );
}

export function DeploymentFormModal({ services, onClose, onSubmit }) {
  const [form, setForm] = useState({
    service: services[0]?._id || '',
    version: '',
    commitSha: '',
    environment: 'production',
    deployedBy: 'Gayatri Dongare',
    status: 'succeeded',
    durationSeconds: 48,
    notes: '',
  });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      await onSubmit({
        ...form,
        durationSeconds: Number(form.durationSeconds),
      });
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <ModalFrame title="Log Service Deployment" onClose={onClose}>
      {error && <div className="error-banner">{error}</div>}
      <form className="form-grid" onSubmit={handleSubmit}>
        <div className="field">
          <label htmlFor="dep-service">Service</label>
          <select
            id="dep-service"
            className="select"
            value={form.service}
            onChange={(e) => setForm({ ...form, service: e.target.value })}
            required
          >
            {services.map((s) => (
              <option key={s._id} value={s._id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>

        <div className="form-row-2">
          <div className="field">
            <label htmlFor="dep-version">Release Tag / Version</label>
            <input
              id="dep-version"
              className="input mono"
              value={form.version}
              onChange={(e) => setForm({ ...form, version: e.target.value })}
              placeholder="v2.15.0"
              required
            />
          </div>
          <div className="field">
            <label htmlFor="dep-sha">Commit SHA (7-40 hex)</label>
            <input
              id="dep-sha"
              className="input mono"
              value={form.commitSha}
              onChange={(e) => setForm({ ...form, commitSha: e.target.value })}
              placeholder="a1b2c3d"
              required
            />
          </div>
        </div>

        <div className="form-row-2">
          <div className="field">
            <label htmlFor="dep-env">Environment</label>
            <select
              id="dep-env"
              className="select"
              value={form.environment}
              onChange={(e) => setForm({ ...form, environment: e.target.value })}
            >
              <option value="production">production</option>
              <option value="staging">staging</option>
              <option value="development">development</option>
            </select>
          </div>
          <div className="field">
            <label htmlFor="dep-status">Deployment Outcome</label>
            <select
              id="dep-status"
              className="select"
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
            >
              <option value="succeeded">succeeded</option>
              <option value="failed">failed</option>
              <option value="rolled_back">rolled_back</option>
            </select>
          </div>
        </div>

        <div className="form-row-2">
          <div className="field">
            <label htmlFor="dep-by">Deployed By</label>
            <input
              id="dep-by"
              className="input"
              value={form.deployedBy}
              onChange={(e) => setForm({ ...form, deployedBy: e.target.value })}
              required
            />
          </div>
          <div className="field">
            <label htmlFor="dep-dur">Duration (seconds)</label>
            <input
              id="dep-dur"
              className="input"
              type="number"
              min="1"
              value={form.durationSeconds}
              onChange={(e) => setForm({ ...form, durationSeconds: e.target.value })}
            />
          </div>
        </div>

        <div className="field">
          <label htmlFor="dep-notes">Release Notes</label>
          <input
            id="dep-notes"
            className="input"
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            placeholder="Summary of changes or rollback reason..."
          />
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '6px' }}>
          <button className="btn" type="button" onClick={onClose}>
            Cancel
          </button>
          <button className="btn btn-primary" type="submit" disabled={saving || !services.length}>
            {saving ? 'Logging...' : 'Save Deployment'}
          </button>
        </div>
      </form>
    </ModalFrame>
  );
}
