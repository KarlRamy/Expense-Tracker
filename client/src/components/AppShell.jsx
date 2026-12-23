import { useState } from 'react'
import { navigationItems } from '../lib/constants.js'
import Brand from './Brand.jsx'
import Icon from './Icon.jsx'

function Sidebar({ page, user, transactionCount, open, onNavigate, onLogout, onClose }) {
  return (
    <aside className={`sidebar ${open ? 'sidebar-open' : ''}`}>
      <div className="sidebar-brand">
        <Brand />
        <button className="icon-button mobile-close" onClick={onClose} aria-label="Close navigation">
          <Icon name="close" />
        </button>
      </div>
      <div className="nav-caption">WORKSPACE</div>
      <nav className="main-nav">
        {navigationItems.map((item) => (
          <button
            key={item.name}
            className={`nav-link ${page === item.name ? 'active' : ''}`}
            onClick={() => onNavigate(item.name)}
          >
            <Icon name={item.icon} size={19} />
            {item.name}
            {item.name === 'Transactions' && <span className="nav-count">{transactionCount}</span>}
          </button>
        ))}
      </nav>

      <div className="sidebar-bottom">
        <div className="sidebar-tip">
          <div className="tip-icon">✦</div>
          <strong>Small steps add up.</strong>
          <p>A little check-in today can make tomorrow feel lighter.</p>
        </div>
        <button className="profile-button" onClick={onLogout}>
          <div className="avatar">{(user?.name || 'P').slice(0, 1).toUpperCase()}</div>
          <span className="profile-copy">
            <strong>{user?.name || 'PocketPath user'}</strong>
            <small>Personal account</small>
          </span>
          <Icon name="logout" size={17} />
        </button>
      </div>
    </aside>
  )
}

function Topbar({ page, user, onOpenMenu }) {
  return (
    <header className="topbar">
      <div className="topbar-left">
        <button className="icon-button mobile-menu" onClick={onOpenMenu} aria-label="Open navigation">
          <Icon name="list" />
        </button>
        <div className="breadcrumbs">
          Workspace <Icon name="chevron" size={14} /> <strong>{page}</strong>
        </div>
      </div>
      <div className="topbar-actions">
        <div className="today-label">
          <Icon name="calendar" size={16} />
          {new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
        </div>
        <span className="topbar-divider" />
        <div className="topbar-avatar" title={user?.name}>
          {(user?.name || 'P').slice(0, 1).toUpperCase()}
        </div>
      </div>
    </header>
  )
}

export default function AppShell({
  page,
  user,
  transactionCount,
  error,
  notice,
  onDismissError,
  onNavigate,
  onLogout,
  children,
}) {
  const [mobileOpen, setMobileOpen] = useState(false)

  function navigate(nextPage) {
    onNavigate(nextPage)
    setMobileOpen(false)
  }

  return (
    <div className="app-shell">
      {mobileOpen && (
        <button
          aria-label="Close navigation"
          className="mobile-scrim"
          onClick={() => setMobileOpen(false)}
        />
      )}
      <Sidebar
        page={page}
        user={user}
        transactionCount={transactionCount}
        open={mobileOpen}
        onNavigate={navigate}
        onLogout={onLogout}
        onClose={() => setMobileOpen(false)}
      />

      <main className="main-panel">
        <Topbar page={page} user={user} onOpenMenu={() => setMobileOpen(true)} />
        <div className="page-content">
          {error && (
            <div className="global-error" role="alert">
              {error}
              <button onClick={onDismissError} aria-label="Dismiss error">
                <Icon name="close" size={16} />
              </button>
            </div>
          )}
          {children}
        </div>
      </main>
      {notice && <div className="toast"><span>✓</span>{notice}</div>}
    </div>
  )
}
