import { useEffect, useRef, useState } from 'react';
import { ErrorBanner, SuccessBanner } from '../components/DashboardMessages.jsx';
import { Icon } from '../components/Icon.jsx';
import { LatencyPanel } from '../components/LatencyChart.jsx';
import { MonitorList, MonitorSkeleton } from '../components/MonitorList.jsx';
import { RecentIncidents } from '../components/RecentIncidents.jsx';

function Metric({ value, loading }) {
  const played = useRef(false);
  const [frame, setFrame] = useState(null);
  useEffect(() => {
    if (loading || played.current) return;
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (preference.matches || !value) {
      played.current = true;
      return;
    }
    let id;
    const start = performance.now();
    const finish = () => {
      cancelAnimationFrame(id);
      played.current = true;
      setFrame(null);
    };
    const tick = (now) => {
      const progress = Math.min(1, (now - start) / 600);
      if (progress >= 1) return finish();
      setFrame(Math.round(value * (1 - 0.15 * (1 - progress) ** 3)));
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    preference.addEventListener('change', finish);
    return () => {
      cancelAnimationFrame(id);
      preference.removeEventListener('change', finish);
    };
  }, [loading, value]);
  if (loading) return '—';
  return <><span aria-hidden="true">{frame ?? value}</span><span className="sr-only">{value}</span></>;
}

function Reveal({ children }) {
  const container = useRef(null);
  useEffect(() => {
    const node = container.current;
    if (!window.IntersectionObserver) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        node.classList.add('in-view');
        observer.disconnect();
      }
    }, { threshold: 0.15 });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return <div ref={container} className="scroll-reveal">{children}</div>;
}

function MonitorSummary({ summary, loading, maxEndpointsPerUser, openIncidents }) {
  return (
    <section className="kpi-grid" aria-label="Monitor summary">
      <article className="kpi-card">
        <span className="kpi-label">Total monitors</span>
        <div>
          <strong><Metric value={summary.total} loading={loading} /></strong>
          <span className="kpi-icon icon-neutral">
            <Icon name="monitors" />
          </span>
        </div>
        <small>
          {maxEndpointsPerUser == null
            ? 'Registered endpoints'
            : `${summary.total} of ${maxEndpointsPerUser} monitors used`}
        </small>
      </article>
      <article className="kpi-card">
        <span className="kpi-label">Operational</span>
        <div>
          <strong className="kpi-green"><Metric value={summary.up} loading={loading} /></strong>
          <span className="kpi-icon icon-green">
            <Icon name="pulse" />
          </span>
        </div>
        <small>Latest recorded check</small>
      </article>
      <article className="kpi-card">
        <span className="kpi-label">Down</span>
        <div>
          <strong className={summary.down ? 'kpi-red' : ''}><Metric value={summary.down} loading={loading} /></strong>
          <span className="kpi-icon icon-red">
            <Icon name="incidents" />
          </span>
        </div>
        <small>Latest recorded check</small>
      </article>
      <article className="kpi-card">
        <span className="kpi-label">Open incidents</span>
        <div>
          <strong><Metric value={openIncidents} loading={loading} /></strong>
          <span className="kpi-icon icon-neutral">
            <Icon name="incidents" />
          </span>
        </div>
        <small>Across all monitors</small>
      </article>
    </section>
  );
}

export function MonitorOverview({ page, messages, monitors, viewIncidents }) {
  const { pageError, pageErrorAction, notice, clearPageError, dismissNotice } = messages;
  const {
    summary,
    loading,
    maxEndpointsPerUser,
    loadEndpoints,
    scheduling,
    endpoints,
    checksByEndpoint,
    expandedEndpointId,
    checkingId,
    checkError,
    cooldownSecondsByEndpoint,
    deletingId,
    historyLoadingId,
    runCheck,
    openDeleteDialog,
    toggleHistory,
    recentIncidents,
    latency
  } = monitors;

  const today = new Date();
  const isOverview = page === 'overview';

  return (
    <>
      <section className="page-heading workspace-hero">
        <div>
          <h1>{page === 'overview' ? 'Monitoring overview' : 'Monitors'}</h1>
          <p className="heading-copy">
            {page === 'overview'
              ? 'Track endpoint health, response times, and incidents in one place.'
              : 'Manage your endpoints and inspect their check history.'}
          </p>
        </div>
        <time dateTime={today.toLocaleDateString('en-CA')}>{today.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}</time>
      </section>
      <ErrorBanner message={pageError} action={pageErrorAction} onDismiss={clearPageError} />
      <SuccessBanner message={notice} onDismiss={dismissNotice} />
      {isOverview && <MonitorSummary
        summary={summary}
        loading={loading}
        maxEndpointsPerUser={maxEndpointsPerUser}
        openIncidents={endpoints.reduce(
          (count, endpoint) => count + (endpoint.open_incident_count ?? 0),
          0
        )}
      />}
      <div className={isOverview ? "dashboard-grid" : "monitor-directory"}>
        <section className="surface monitors-surface" aria-labelledby="monitor-heading">
          <div className="surface-heading">
            <div>
              <h2 id="monitor-heading">
                {page === 'overview' ? 'Your monitors' : 'All monitors'}{' '}
                <span className="heading-count">{summary.total}</span>
              </h2>
              <p>Current status from the latest persisted check.</p>
            </div>
            <div className="surface-controls">
              <button
                className="secondary-button compact-refresh"
                type="button"
                onClick={loadEndpoints}
                aria-label="Refresh monitors"
              >
                <Icon name="refresh" size={15} /> Refresh
              </button>
            </div>
          </div>
          {loading ? (
            <MonitorSkeleton />
          ) : (
            <MonitorList
              scheduling={scheduling}
              endpoints={endpoints}
              checksByEndpoint={checksByEndpoint}
              expandedEndpointId={expandedEndpointId}
              checkingId={checkingId}
              checkError={checkError}
              cooldownSecondsByEndpoint={cooldownSecondsByEndpoint}
              deletingId={deletingId}
              historyLoadingId={historyLoadingId}
              error={pageError}
              onRetry={loadEndpoints}
              onCheck={runCheck}
              onDelete={openDeleteDialog}
              onHistory={toggleHistory}
            />
          )}
        </section>
        {isOverview && <Reveal><RecentIncidents incidents={recentIncidents} scheduling={scheduling} onViewAll={viewIncidents} /></Reveal>}
      </div>
      <Reveal><LatencyPanel endpoints={endpoints} {...latency} /></Reveal>
    </>
  );
}
