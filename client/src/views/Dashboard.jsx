import { useState } from 'react';
import { AddMonitorDialog } from '../components/AddMonitorDialog.jsx';
import { Topbar } from '../components/DashboardNavigation.jsx';
import { DeleteMonitorDialog } from '../components/DeleteMonitorDialog.jsx';
import { Incidents } from './Incidents.jsx';
import { MonitorOverview } from './MonitorOverview.jsx';

export function Dashboard({ page, setPage, user, signingOut, handleLogout, messages, monitors, incidents }) {
  const [dark, setDark] = useState(() => {
    try { return localStorage.getItem('pulsecheck.workspace.theme') === 'dark'; }
    catch { return false; }
  });
  function toggleTheme() {
    setDark(!dark);
    try { localStorage.setItem('pulsecheck.workspace.theme', dark ? 'light' : 'dark'); }
    catch { /* The preference still applies for this session. */ }
  }
  const { summary, loading, maxEndpointsPerUser, scheduling, hasOpenIncidents } = monitors;
  const { clearPageError, pageError, setPageError } = messages;
  const atMonitorLimit = maxEndpointsPerUser != null && summary.total >= maxEndpointsPerUser;
  const currentDown = summary.down > 0;
  const systemPending = !summary.total || summary.unchecked > 0;
  const systemTone = currentDown
    ? 'system-degraded'
    : systemPending
      ? 'system-pending'
      : 'system-operational';
  const systemLabel = loading
    ? 'Loading status'
    : !summary.total
      ? 'No monitors yet'
      : currentDown
        ? 'Degraded'
        : summary.unchecked
          ? 'Awaiting first checks'
          : 'All monitored endpoints up';

  function navigate(nextPage) {
    setPage(nextPage);
    clearPageError();
  }

  return (
    <div className="app-shell" data-theme={dark ? 'dark' : 'light'}>
      <Topbar
        dark={dark}
        toggleTheme={toggleTheme}
        page={page}
        onNavigate={navigate}
        hasOpenIncidents={hasOpenIncidents}
        systemTone={systemTone}
        systemLabel={systemLabel}
        canAddMonitor={Boolean(scheduling) && !atMonitorLimit}
        atMonitorLimit={atMonitorLimit}
        openForm={monitors.openForm}
        user={user}
        monitorCount={summary.total}
        maxEndpointsPerUser={maxEndpointsPerUser}
        scheduling={scheduling}
        signingOut={signingOut}
        handleLogout={handleLogout}
      />
      <main id="overview" className="main-area">
        <div className="page-content">
          {page === 'incidents' ? (
            <Incidents
              incidentFeed={incidents.feed}
              incidentsLoading={incidents.loading}
              pageError={pageError}
              viewMonitors={() => navigate('overview')}
              dismissError={() => setPageError('')}
            />
          ) : (
            <MonitorOverview
              page={page}
              messages={messages}
              monitors={monitors}
              viewIncidents={() => navigate('incidents')}
            />
          )}
          <footer className="page-footer">
            <span>
              PulseCheck <span className="footer-separator">·</span> API monitoring
            </span>
          </footer>
        </div>
      </main>
      {monitors.formOpen && (
        <AddMonitorDialog
          scheduling={scheduling}
          atMonitorLimit={atMonitorLimit}
          form={monitors.form}
          setForm={monitors.setForm}
          formError={monitors.formError}
          saving={monitors.saving}
          onClose={monitors.closeForm}
          onSubmit={monitors.handleSubmit}
        />
      )}
      {monitors.deleteTarget && (
        <DeleteMonitorDialog
          endpoint={monitors.deleteTarget}
          busy={monitors.deletingId === monitors.deleteTarget.id}
          error={monitors.deleteError}
          onCancel={monitors.closeDeleteDialog}
          onConfirm={monitors.handleDeleteMonitor}
        />
      )}
    </div>
  );
}
