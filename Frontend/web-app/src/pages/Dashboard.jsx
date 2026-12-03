import { useMemo } from 'react'
import { useNavigate, useOutletContext } from 'react-router-dom'
import { ArrowDownRight, ArrowRight, ArrowUpRight, Clock3, MapPin, Plus, Radio, Users } from 'lucide-react'
import PassengerMap from '../components/PassengerMap'
import { statusLabels } from '../data/demoPassengers'

const todayLabel = new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
  .format(new Date())
  .toLocaleUpperCase('fr-FR')

function Avatar({ passenger, small = false }) {
  return <span className={`passenger-avatar ${passenger.color} ${small ? 'avatar-small' : ''}`}>{passenger.initials}</span>
}

function Status({ status }) {
  return <span className={`status-pill status-${status}`}><i />{statusLabels[status]}</span>
}

export default function Dashboard() {
  const { passengers, setSelectedId, selectedId } = useOutletContext()
  const navigate = useNavigate()
  const active = useMemo(() => passengers.filter((passenger) => passenger.status === 'tracking'), [passengers])
  const onlineCount = passengers.filter((passenger) => passenger.status !== 'offline').length
  const offlineCount = passengers.length - onlineCount
  const selectPassenger = (id) => {
    setSelectedId(id)
    navigate('/supervisor/tracking')
  }

  return (
    <>
      <div className="page-heading">
        <div><p className="eyebrow">{todayLabel}</p><h1>Bonjour, Admin <span className="wave">✦</span></h1><p className="page-subtitle">Voici ce qui se passe avec vos passagers aujourd’hui.</p></div>
        <button className="button button-primary" onClick={() => navigate('/supervisor/passengers/new')}><Plus size={17} /> Nouveau passager</button>
      </div>
      <section className="stats-grid">
        <article className="stat-card"><div className="stat-top"><span className="stat-icon blue-icon"><Users size={18} /></span><span className="stat-trend"><ArrowUpRight size={14} /> 12%</span></div><div className="stat-value">{passengers.length}<span className="stat-unit">passagers</span></div><div className="stat-label">Total des passagers</div><div className="stat-foot">Comptes créés dans votre espace</div></article>
        <article className="stat-card"><div className="stat-top"><span className="stat-icon green-icon"><Radio size={18} /></span><span className="stat-live"><i /> EN DIRECT</span></div><div className="stat-value">{active.length}<span className="stat-unit">passagers</span></div><div className="stat-label">En cours de suivi</div><div className="stat-foot">Partage GPS activé actuellement</div></article>
        <article className="stat-card"><div className="stat-top"><span className="stat-icon amber-icon"><Clock3 size={18} /></span><span className="stat-trend muted-trend"><ArrowDownRight size={14} /> 2</span></div><div className="stat-value">{offlineCount}<span className="stat-unit">passagers</span></div><div className="stat-label">Hors ligne</div><div className="stat-foot">{onlineCount} passagers connectés récemment</div></article>
      </section>
      <section className="dashboard-grid">
        <article className="panel map-panel">
          <div className="panel-heading"><div><h2>Carte des passagers</h2><p>Positions partagées en temps réel</p></div><button className="text-button" onClick={() => navigate('/supervisor/tracking')}>Voir le suivi <ArrowRight size={15} /></button></div>
          <div className="map-legend"><span><i className="legend-green" /> En suivi <strong>{active.length}</strong></span><span><i className="legend-blue" /> En ligne</span></div>
          <PassengerMap passengers={passengers.filter((p) => p.status !== 'offline')} selectedId={selectedId} onSelect={setSelectedId} height={330} />
          <div className="map-footer"><span><i className="live-dot" /> Actualisation automatique activée</span><span>Casablanca, Maroc</span></div>
        </article>
        <article className="panel activity-panel">
          <div className="panel-heading"><div><h2>Suivi en cours</h2><p>{active.length} passagers partagent leur position</p></div><span className="count-badge">{active.length}</span></div>
          <div className="activity-list">
            {active.length ? active.map((passenger) => (
              <button className="activity-row" key={passenger.id} onClick={() => selectPassenger(passenger.id)}>
                <Avatar passenger={passenger} />
                <span className="activity-main"><strong>{passenger.name}</strong><small><MapPin size={12} /> Casablanca, Maroc</small></span>
                <span className="activity-meta"><Status status={passenger.status} /><small>{passenger.lastSeen}</small></span>
              </button>
            )) : <div className="empty-state"><Radio size={22} /><strong>Aucun suivi en cours</strong><span>Les passagers actifs apparaîtront ici.</span></div>}
          </div>
          <button className="panel-bottom-link" onClick={() => navigate('/supervisor/passengers')}>Gérer les passagers <ArrowRight size={15} /></button>
        </article>
      </section>
      <section className="panel recent-panel">
        <div className="panel-heading"><div><h2>Passagers récents</h2><p>Les derniers comptes de votre espace</p></div><button className="text-button" onClick={() => navigate('/supervisor/passengers')}>Tout voir <ArrowRight size={15} /></button></div>
        <div className="table-wrap">
          <table><thead><tr><th>PASSAGER</th><th>CONTACT</th><th>STATUT</th><th>DERNIÈRE ACTIVITÉ</th><th /></tr></thead>
            <tbody>{passengers.slice(0, 4).map((passenger) => <tr key={passenger.id}>
              <td><span className="table-person"><Avatar passenger={passenger} small /><strong>{passenger.name}</strong></span></td><td><span className="contact-text">{passenger.email}</span></td><td><Status status={passenger.status} /></td><td><span className="last-seen"><Clock3 size={13} />{passenger.lastSeen}</span></td><td><button className="row-arrow" aria-label={`Suivre ${passenger.name}`} onClick={() => selectPassenger(passenger.id)}><ArrowRight size={16} /></button></td>
            </tr>)}</tbody>
          </table>
        </div>
      </section>
    </>
  )
}
