import React from 'react';
import { Brand } from './Brand.jsx';
import { Icon } from './Icon.jsx';
import { ProfileMenu } from './ProfileMenu.jsx';

const pages = [
  { id: 'overview', label: 'Overview' },
  { id: 'monitors', label: 'Monitors' },
  { id: 'incidents', label: 'Incidents' }
];

export function Topbar({
  dark,
  toggleTheme,
  page,
  onNavigate,
  hasOpenIncidents,
  systemTone,
  systemLabel,
  canAddMonitor,
  atMonitorLimit,
  openForm,
  user,
  monitorCount,
  maxEndpointsPerUser,
  scheduling,
  signingOut,
  handleLogout
}) {
  return (
    <header className="topbar">
      <div className="topbar-inner">
        <Brand
          href="#overview"
          onClick={(event) => {
            event.preventDefault();
            onNavigate('overview');
          }}
        />
        <nav className="primary-nav" style={{ '--active-tab': pages.findIndex(({ id }) => id === page) }} aria-label="Workspace">
          {pages.map(({ id, label }) => (
            <button
              className="nav-item"
              aria-current={page === id ? 'page' : undefined}
              type="button"
              key={id}
              onClick={() => onNavigate(id)}
            >
              <Icon name={id} size={15} />
              {label}
              {id === 'incidents' && hasOpenIncidents && (
                <span className="nav-indicator" aria-label="Open incidents" />
              )}
            </button>
          ))}
        </nav>
        <div className="topbar-actions">
          {systemLabel && (
            <span className={`system-pill ${systemTone}`}>
              <span className="live-dot" />
              {systemLabel}
            </span>
          )}
          <button
            className="primary-button add-button"
            type="button"
            disabled={!canAddMonitor}
            title={atMonitorLimit ? 'Monitor limit reached' : undefined}
            onClick={openForm}
          >
            <Icon name="plus" size={16} />
            <span>Add monitor</span>
          </button>
          <button className="icon-button theme-switch" type="button" aria-label="Dark mode" aria-pressed={dark}
            title={dark ? 'Switch to light mode' : 'Switch to dark mode'} onClick={toggleTheme}>
            <Icon key={String(dark)} name={dark ? 'sun' : 'moon'} size={17} />
          </button>
          <ProfileMenu
            user={user}
            monitorCount={monitorCount}
            maxEndpointsPerUser={maxEndpointsPerUser}
            scheduling={scheduling}
            signingOut={signingOut}
            onLogout={handleLogout}
          />
        </div>
      </div>
    </header>
  );
}
