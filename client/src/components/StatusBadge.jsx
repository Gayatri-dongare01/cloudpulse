const BADGE_CLASS_MAP = {
  operational: 'badge-green',
  succeeded: 'badge-green',
  resolved: 'badge-green',
  degraded: 'badge-amber',
  investigating: 'badge-amber',
  mitigated: 'badge-sky',
  maintenance: 'badge-sky',
  outage: 'badge-red',
  failed: 'badge-red',
  rolled_back: 'badge-amber',
  open: 'badge-red',
  'SEV-1': 'badge-red',
  'SEV-2': 'badge-amber',
  'SEV-3': 'badge-sky',
  'SEV-4': 'badge-neutral',
};

export function StatusBadge({ value, withDot = true }) {
  const tone = BADGE_CLASS_MAP[value] || 'badge-neutral';
  const label = String(value).replace('_', ' ');

  return (
    <span className={`badge ${tone}`}>
      {withDot && <span className="status-dot" aria-hidden="true" />}
      {label}
    </span>
  );
}
