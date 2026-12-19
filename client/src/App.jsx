import { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  LayoutDashboard,
  Moon,
  RefreshCw,
  Rocket,
  Server,
  Sun,
} from 'lucide-react';
import { api } from './api/client.js';
import { DashboardView } from './components/DashboardView.jsx';
import { DeploymentsView } from './components/DeploymentsView.jsx';
import { IncidentsView } from './components/IncidentsView.jsx';
import {
  DeploymentFormModal,
  IncidentFormModal,
  ServiceFormModal,
} from './components/Modals.jsx';
import { ServicesView } from './components/ServicesView.jsx';

export function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [theme, setTheme] = useState('dark');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState(null);

  const [summary, setSummary] = useState(null);
  const [services, setServices] = useState([]);
  const [incidents, setIncidents] = useState([]);
  const [deployments, setDeployments] = useState([]);
  const [selectedIncidentId, setSelectedIncidentId] = useState(null);

  const [serviceFilters, setServiceFilters] = useState({
    search: '',
    environment: '',
    status: '',
  });
  const [incidentFilters, setIncidentFilters] = useState({
    search: '',
    status: '',
    severity: '',
  });
  const [deploymentFilters, setDeploymentFilters] = useState({
    environment: '',
    status: '',
  });

  const [serviceModal, setServiceModal] = useState(null); // null | { mode: 'create' | 'edit', service? }
  const [showIncidentModal, setShowIncidentModal] = useState(false);
  const [showDeploymentModal, setShowDeploymentModal] = useState(false);

  const showToast = useCallback((message, type = 'info') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3200);
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [summaryRes, servicesRes, incidentsRes, deploymentsRes] = await Promise.all([
        api.getDashboardSummary(),
        api.getServices(serviceFilters),
        api.getIncidents(incidentFilters),
        api.getDeployments(deploymentFilters),
      ]);
      setSummary(summaryRes.data);
      setServices(servicesRes.data);
      setIncidents(incidentsRes.data);
      setDeployments(deploymentsRes.data);
    } catch (err) {
      setError(err.message || 'Unable to connect to CloudPulse API.');
    } finally {
      setLoading(false);
    }
  }, [serviceFilters, incidentFilters, deploymentFilters]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  async function handleSaveService(payload) {
    if (serviceModal?.mode === 'edit' && serviceModal.service) {
      await api.updateService(serviceModal.service._id, payload);
      showToast('Service updated');
    } else {
      await api.createService(payload);
      showToast('New service registered');
    }
    await loadAll();
  }

  async function handleQuickServiceStatus(id, status) {
    try {
      await api.updateService(id, { status });
      showToast(`Service marked as ${status}`);
      await loadAll();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function handleDeleteService(service) {
    if (!window.confirm(`Delete "${service.name}" and its linked incidents/deployments?`)) return;
    try {
      await api.deleteService(service._id);
      showToast(`Deleted ${service.name}`);
      await loadAll();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function handleCreateIncident(payload) {
    const res = await api.createIncident(payload);
    setSelectedIncidentId(res.data._id);
    showToast(`Opened ${res.data.incidentKey}`);
    await loadAll();
  }

  async function handleUpdateIncident(id, payload) {
    try {
      await api.updateIncident(id, payload);
      showToast('Incident updated');
      await loadAll();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function handleAddTimelineNote(id, payload) {
    try {
      await api.addTimelineNote(id, payload);
      showToast('Timeline note posted');
      await loadAll();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function handleDeleteIncident(incident) {
    if (!window.confirm(`Delete incident ${incident.incidentKey}?`)) return;
    try {
      await api.deleteIncident(incident._id);
      if (selectedIncidentId === incident._id) setSelectedIncidentId(null);
      showToast(`Deleted ${incident.incidentKey}`);
      await loadAll();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function handleCreateDeployment(payload) {
    await api.createDeployment(payload);
    showToast(`Logged deployment ${payload.version}`);
    await loadAll();
  }

  async function handleDeleteDeployment(dep) {
    if (!window.confirm(`Delete deployment record ${dep.version}?`)) return;
    try {
      await api.deleteDeployment(dep._id);
      showToast('Deployment deleted');
      await loadAll();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  const activeIncidentCount = summary?.kpis?.activeIncidentCount || 0;

  const pageMeta = {
    dashboard: {
      title: 'Operations Overview',
      subtitle: 'Real-time cloud service health, SLA compliance, and active incident queue.',
    },
    services: {
      title: 'Service Catalog',
      subtitle: 'Track microservices, ownership, environments, latency, and health states.',
    },
    incidents: {
      title: 'Incident Response',
      subtitle: 'Manage incident lifecycle, timeline updates, root causes, and MTTR.',
    },
    deployments: {
      title: 'Deployment Log',
      subtitle: 'Audit production and staging releases to correlate changes with outages.',
    },
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div>
          <div className="brand">
            <div className="brand-icon">
              <Activity size={19} />
            </div>
            <div>
              <p className="brand-title">CloudPulse</p>
              <p className="brand-sub">SRE &amp; Ops Console</p>
            </div>
          </div>

          <nav className="nav-list" aria-label="Primary navigation">
            <button
              className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`}
              onClick={() => setActiveTab('dashboard')}
            >
              <span className="nav-item-left">
                <LayoutDashboard size={17} /> Overview
              </span>
            </button>

            <button
              className={`nav-item ${activeTab === 'services' ? 'active' : ''}`}
              onClick={() => setActiveTab('services')}
            >
              <span className="nav-item-left">
                <Server size={17} /> Services
              </span>
              <span className="nav-count">{services.length}</span>
            </button>

            <button
              className={`nav-item ${activeTab === 'incidents' ? 'active' : ''}`}
              onClick={() => setActiveTab('incidents')}
            >
              <span className="nav-item-left">
                <AlertTriangle size={17} /> Incidents
              </span>
              <span className={`nav-count ${activeIncidentCount > 0 ? 'alert' : ''}`}>
                {activeIncidentCount}
              </span>
            </button>

            <button
              className={`nav-item ${activeTab === 'deployments' ? 'active' : ''}`}
              onClick={() => setActiveTab('deployments')}
            >
              <span className="nav-item-left">
                <Rocket size={17} /> Deployments
              </span>
              <span className="nav-count">{deployments.length}</span>
            </button>
          </nav>
        </div>

        <div className="sidebar-footer">
          <div className="sidebar-health-box">
            <div className="sidebar-health-head">
              <span>Fleet Health</span>
              <strong style={{ color: 'var(--text-primary)' }}>
                {summary?.kpis?.avgUptime ?? 100}%
              </strong>
            </div>
            <div className="progress-track" style={{ marginTop: 0 }}>
              <div
                className="progress-fill green"
                style={{ width: `${Math.min(100, summary?.kpis?.avgUptime ?? 100)}%` }}
              />
            </div>
          </div>

          <button
            className="btn"
            onClick={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
          >
            {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
            {theme === 'dark' ? 'Light Theme' : 'Dark Theme'}
          </button>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div>
            <h1 className="page-title">{pageMeta[activeTab].title}</h1>
            <p className="page-subtitle">{pageMeta[activeTab].subtitle}</p>
          </div>

          <div className="topbar-actions">
            <span className={`live-pill ${activeIncidentCount > 0 ? 'warning' : ''}`}>
              <span className="pulse-dot" aria-hidden="true" />
              {activeIncidentCount > 0
                ? `${activeIncidentCount} Active Incident${activeIncidentCount > 1 ? 's' : ''}`
                : 'All Systems Operational'}
            </span>
            <button className="btn" onClick={loadAll} disabled={loading}>
              <RefreshCw size={15} /> Refresh
            </button>
            <button className="btn btn-primary" onClick={() => setShowIncidentModal(true)}>
              <AlertTriangle size={15} /> Report Incident
            </button>
          </div>
        </header>

        {error && <div className="error-banner">{error}</div>}

        {activeTab === 'dashboard' && (
          <DashboardView
            summary={summary}
            loading={loading}
            onNavigate={setActiveTab}
            onOpenNewIncident={() => setShowIncidentModal(true)}
            onSelectIncident={(id) => {
              setSelectedIncidentId(id);
              setActiveTab('incidents');
            }}
          />
        )}

        {activeTab === 'services' && (
          <ServicesView
            services={services}
            filters={serviceFilters}
            onFilterChange={setServiceFilters}
            onOpenCreate={() => setServiceModal({ mode: 'create' })}
            onOpenEdit={(service) => setServiceModal({ mode: 'edit', service })}
            onDelete={handleDeleteService}
            onQuickStatusChange={handleQuickServiceStatus}
          />
        )}

        {activeTab === 'incidents' && (
          <IncidentsView
            incidents={incidents}
            selectedId={selectedIncidentId}
            onSelect={setSelectedIncidentId}
            filters={incidentFilters}
            onFilterChange={setIncidentFilters}
            onOpenCreate={() => setShowIncidentModal(true)}
            onUpdateIncident={handleUpdateIncident}
            onAddNote={handleAddTimelineNote}
            onDeleteIncident={handleDeleteIncident}
          />
        )}

        {activeTab === 'deployments' && (
          <DeploymentsView
            deployments={deployments}
            filters={deploymentFilters}
            onFilterChange={setDeploymentFilters}
            onOpenCreate={() => setShowDeploymentModal(true)}
            onDelete={handleDeleteDeployment}
          />
        )}
      </main>

      {serviceModal && (
        <ServiceFormModal
          initialService={serviceModal.service}
          onClose={() => setServiceModal(null)}
          onSubmit={handleSaveService}
        />
      )}

      {showIncidentModal && (
        <IncidentFormModal
          services={services}
          onClose={() => setShowIncidentModal(false)}
          onSubmit={handleCreateIncident}
        />
      )}

      {showDeploymentModal && (
        <DeploymentFormModal
          services={services}
          onClose={() => setShowDeploymentModal(false)}
          onSubmit={handleCreateDeployment}
        />
      )}

      {toast && <div className={`toast ${toast.type}`}>{toast.message}</div>}
    </div>
  );
}

export default App;
