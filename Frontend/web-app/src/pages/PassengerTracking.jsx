import { useEffect, useState } from 'react'
import { useNavigate, useOutletContext } from 'react-router-dom'
import { ArrowLeft, LocateFixed, MapPin, Radio, Signal } from 'lucide-react'
import PassengerMap from '../components/PassengerMap'
import { statusLabels } from '../data/demoPassengers'
import { subscribeToPassenger } from '../services/websocketService'

export default function PassengerTracking() {
  const { passengers, selectedId, setSelectedId, updatePassengerPosition } = useOutletContext()
  const navigate = useNavigate()
  const [routeHistory, setRouteHistory] = useState({ passengerId: null, points: [] })
  const [connectionError, setConnectionError] = useState('')
  const selected = passengers.find((p) => p.id === selectedId) || passengers.find((p) => p.status === 'tracking') || passengers[0]
  const selectedIdCurrent = selected?.id
  const active = passengers.filter((p) => p.status === 'tracking')

  useEffect(() => {
    if (!selectedIdCurrent) return undefined
    const unsubscribe = subscribeToPassenger(selectedIdCurrent, (position) => {
      setConnectionError('')
      if (Number.isFinite(position.latitude) && Number.isFinite(position.longitude)) {
        const coordinates = [position.latitude, position.longitude]
        setRouteHistory((current) => ({
          passengerId: selectedIdCurrent,
          points: [...(current.passengerId === selectedIdCurrent ? current.points : []), coordinates].slice(-20),
        }))
        updatePassengerPosition(selectedIdCurrent, coordinates)
      }
    }, (error) => setConnectionError(error.message))
    return unsubscribe
  }, [selectedIdCurrent, updatePassengerPosition])

  const coordinates = selected?.position || [0, 0]
  const lastUpdated = selected?.updatedAt ? new Date(selected.updatedAt).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', second: '2-digit' }) : '—'
  const route = routeHistory.passengerId === selected?.id ? routeHistory.points : selected?.history || (selected?.position ? [selected.position] : [])

  return (
    <>
      <div className="page-heading tracking-heading"><div><p className="eyebrow">LOCALISATION GPS</p><h1>Suivi en direct</h1><p className="page-subtitle">Visualisez les positions partagées par vos passagers.</p></div><span className="live-banner"><i /> {active.length} partage{active.length > 1 ? 's' : ''} actif{active.length > 1 ? 's' : ''}</span></div>
      <section className="tracking-layout">
        <article className="panel tracking-map-panel">
          <div className="panel-heading tracking-map-heading"><div><h2>Carte de localisation</h2><p>Les positions s’actualisent automatiquement</p></div><div className={`gps-status ${selected?.status === 'offline' ? 'gps-offline' : ''}`}><span className="gps-signal"><Signal size={15} /></span><span><strong>{selected?.status === 'tracking' ? 'GPS actif' : selected?.status === 'online' ? 'En attente' : 'GPS hors ligne'}</strong><small>{selected?.status === 'tracking' ? 'Signal disponible' : 'Dernière position connue'}</small></span></div></div>
          {connectionError && <div className="error-banner warning-banner">{connectionError}</div>}
          <PassengerMap passengers={passengers.filter((p) => p.status !== 'offline')} selectedId={selected?.id} onSelect={setSelectedId} height={440} route={route} />
          <div className="coordinate-strip"><div><span className="coordinate-icon"><MapPin size={16} /></span><span><small>LATITUDE</small><strong>{coordinates[0].toFixed(5)}°</strong></span></div><span className="coordinate-separator" /><div><span className="coordinate-icon"><LocateFixed size={16} /></span><span><small>LONGITUDE</small><strong>{coordinates[1].toFixed(5)}°</strong></span></div><div className="coordinate-time"><small>DERNIÈRE MISE À JOUR</small><strong>{lastUpdated}</strong></div></div>
        </article>
        <aside className="panel tracking-side-panel">
          <div className="panel-heading"><div><h2>Passagers suivis</h2><p>{active.length} partage{active.length > 1 ? 's' : ''} de position actif{active.length > 1 ? 's' : ''}</p></div><span className="count-badge">{active.length}</span></div>
          <div className="tracking-passenger-list">
            {passengers.map((p) => <button key={p.id} className={`tracking-person ${p.id === selected?.id ? 'selected' : ''}`} onClick={() => setSelectedId(p.id)}>
              <span className={`passenger-avatar ${p.color}`}>{p.initials}</span><span className="tracking-person-info"><strong>{p.name}</strong><small>{p.email}</small><small className="tracking-location"><MapPin size={12} />{p.position[0].toFixed(4)}, {p.position[1].toFixed(4)}</small></span><i className={`person-status-dot ${p.status}`} />
            </button>)}
          </div>
          {selected && <div className="selected-details"><div className="detail-caption">PASSAGER SÉLECTIONNÉ</div><div className="selected-name"><span className={`passenger-avatar ${selected.color} avatar-small`}>{selected.initials}</span><strong>{selected.name}</strong></div><div className="selected-detail-row"><span>Statut GPS</span><span className={`status-pill status-${selected.status}`}><i />{statusLabels[selected.status]}</span></div><div className="selected-detail-row"><span>Dernière position</span><strong>{selected.lastSeen}</strong></div><div className="selected-detail-row"><span>Trajet reçu</span><strong>{route.length} positions</strong></div></div>}
          <div className="privacy-note"><Radio size={16} /><span><strong>Partage volontaire</strong><small>Le suivi est visible uniquement lorsque le passager active le partage GPS.</small></span></div>
        </aside>
      </section>
      <button className="back-link" onClick={() => navigate('/')}><ArrowLeft size={15} /> Retour au tableau de bord</button>
    </>
  )
}
