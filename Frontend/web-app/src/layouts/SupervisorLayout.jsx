import { NavLink, Outlet, useLocation, useNavigate, useOutletContext } from 'react-router-dom'
import { Activity, Bell, LayoutDashboard, MapPinned, Search, Users, UserRound } from 'lucide-react'

const pageTitles = {
  '/': 'Vue d’ensemble',
  '/supervisor/passengers': 'Passagers',
  '/supervisor/tracking': 'Suivi en direct',
}

export default function SupervisorLayout() {
  const context = useOutletContext()
  const location = useLocation()
  const navigate = useNavigate()
  const title = pageTitles[location.pathname] || (location.pathname.includes('/tracking') ? 'Suivi en direct' : 'Nouveau passager')

  return (
    <div className="supervisor-shell">
      <aside className="sidebar">
        <NavLink to="/" className="brand">
          <span className="brand-mark"><MapPinned size={19} /></span>
          <span>atlas<span className="brand-light">track</span><small>PASSENGER MONITORING</small></span>
        </NavLink>
        <div className="workspace-label">ESPACE SUPERVISEUR</div>
        <nav className="side-nav">
          <NavLink to="/" end><LayoutDashboard size={18} /> Tableau de bord</NavLink>
          <NavLink to="/supervisor/passengers"><Users size={18} /> Passagers</NavLink>
          <NavLink to="/supervisor/tracking"><Activity size={18} /> Suivi en direct <span className="nav-live-dot" /></NavLink>
        </nav>
        <div className="sidebar-bottom">
          <div className="support-card"><span className="support-icon"><Activity size={16} /></span><strong>Suivi sécurisé</strong><p>Les positions sont partagées avec le consentement du passager.</p></div>
          <button className="switch-space" onClick={() => navigate('/passenger/login')}>
            <span className="space-avatar"><UserRound size={17} /></span>
            <span><strong>Espace passager</strong><small>Accéder à mon compte</small></span>
            <span className="switch-arrow">↗</span>
          </button>
        </div>
      </aside>
      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumb">Application <span>/</span> <strong>{title}</strong></div>
          <div className="topbar-actions">
            <button className="icon-button" aria-label="Rechercher" onClick={() => navigate('/supervisor/passengers')}><Search size={18} /></button>
            <button className="icon-button notification-button" aria-label="Notifications"><Bell size={18} /><i /></button>
            <span className="top-divider" />
            <button className="profile-button"><span className="supervisor-avatar">AD</span><span><strong>Admin Demo</strong><small>Superviseur</small></span><span className="chevron">⌄</span></button>
          </div>
        </header>
        {context.notice && <div className="app-notice" role="status"><span>{context.notice}</span><button onClick={context.clearNotice} aria-label="Fermer">×</button></div>}
        <div className="page-content"><Outlet context={context} /></div>
      </main>
    </div>
  )
}
