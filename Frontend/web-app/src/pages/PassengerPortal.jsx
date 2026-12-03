import { useEffect, useRef, useState } from 'react'
import { Navigate, useNavigate, useOutletContext } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Check, ChevronRight, CircleHelp, Compass, LockKeyhole, LogOut, MapPin, Radio, ShieldCheck, Smartphone, UserRound } from 'lucide-react'
import PassengerMap from '../components/PassengerMap'
import { authService } from '../services/authService'
import { locationService } from '../services/locationService'

export function PassengerLogin() {
  const { passengers, setCurrentPassengerId } = useOutletContext()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const login = async (event) => {
    event.preventDefault()
    setError('')
    setLoading(true)
    try {
      if (import.meta.env.VITE_API_URL) {
        const { data } = await authService.login({ email, password })
        if (data.token) localStorage.setItem('accessToken', data.token)
        const user = passengers.find((p) => p.email === email) || data.user
        if (!user?.id) throw new Error('Ce compte passager est introuvable.')
        setCurrentPassengerId(user.id)
      } else {
        const passenger = passengers.find((p) => p.email.toLowerCase() === email.toLowerCase())
        if (!passenger || password.length < 8) throw new Error('Email ou mot de passe invalide. En démo, utilisez un email de la liste des passagers et 8 caractères minimum.')
        setCurrentPassengerId(passenger.id)
      }
      navigate('/passenger')
    } catch (requestError) {
      setError(requestError.response?.data?.message || requestError.message || 'Connexion impossible. Réessayez.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="passenger-login-page">
      <div className="passenger-login-header"><button className="passenger-brand" onClick={() => navigate('/')}><span className="brand-mark"><MapPin size={18} /></span> atlas<span>track</span></button><button className="return-supervisor" onClick={() => navigate('/')}>Espace superviseur <ArrowRight size={15} /></button></div>
      <div className="login-content">
        <div className="login-visual"><div className="visual-orbit orbit-one" /><div className="visual-orbit orbit-two" /><div className="visual-pin"><MapPin size={27} fill="currentColor" /></div><div className="visual-card visual-card-top"><span className="live-dot" /> Position partagée <strong>En sécurité</strong></div><div className="visual-card visual-card-bottom"><span className="mini-avatar">YA</span><span><strong>Votre trajet</strong><small>Visible par votre superviseur</small></span><ShieldCheck size={18} /></div><div className="visual-caption">Votre sécurité, notre priorité.</div></div>
        <form className="login-form" onSubmit={login}><span className="login-icon"><UserRound size={20} /></span><p className="eyebrow">ESPACE PASSAGER</p><h1>Bon retour</h1><p className="login-subtitle">Connectez-vous pour gérer le partage de votre position.</p>
          <label>Adresse email<div className="input-with-icon"><UserRound size={16} /><input type="email" placeholder="vous@exemple.com" value={email} onChange={(e) => setEmail(e.target.value)} required /></div></label>
          <label>Mot de passe<div className="input-with-icon"><LockKeyhole size={16} /><input type="password" placeholder="Votre mot de passe" value={password} onChange={(e) => setPassword(e.target.value)} required /></div></label>
          {error && <p className="form-error">{error}</p>}
          <button type="submit" className="button button-primary login-submit" disabled={loading}>{loading ? 'Connexion…' : 'Se connecter'} <ArrowRight size={16} /></button>
          {!import.meta.env.VITE_API_URL && <div className="demo-hint"><CircleHelp size={15} /><span>Mode démo : utilisez un email de passager créé et un mot de passe d’au moins 8 caractères.</span></div>}
          <div className="login-security"><ShieldCheck size={14} /> Connexion sécurisée · Vos données restent privées</div>
        </form>
      </div>
      <footer className="portal-footer">© 2026 AtlasTrack <span>•</span> Partage de position sécurisé et volontaire</footer>
    </main>
  )
}

export function PassengerHome() {
  const { passengers, currentPassengerId, updatePassenger, updatePassengerPosition, setCurrentPassengerId } = useOutletContext()
  const passenger = passengers.find((p) => p.id === currentPassengerId)
  const [sharing, setSharing] = useState(false)
  const [consent, setConsent] = useState(false)
  const [position, setPosition] = useState(null)
  const [error, setError] = useState('')
  const [syncError, setSyncError] = useState('')
  const [startedAt, setStartedAt] = useState(null)
  const [route, setRoute] = useState([])
  const stopWatch = useRef(null)
  const navigate = useNavigate()

  useEffect(() => () => stopWatch.current?.(), [])
  if (!passenger) return <Navigate to="/passenger/login" replace />

  const startSharing = () => {
    setError('')
    setSyncError('')
    setConsent(false)
    setSharing(true)
    setStartedAt(new Date())
    stopWatch.current = locationService.watch(passenger.id, (fix) => {
      setPosition(fix)
      setRoute((points) => [...points.slice(-19), [fix.latitude, fix.longitude]])
      updatePassengerPosition(passenger.id, [fix.latitude, fix.longitude])
    }, (gpsError) => {
      setError(gpsError.message || 'Impossible d’obtenir la position. Vérifiez les autorisations GPS.')
      setSharing(false)
      updatePassenger(passenger.id, { status: 'online' })
    }, (requestError) => {
      setSyncError(requestError.response?.data?.message || 'La position GPS est reçue, mais son envoi au serveur a échoué.')
    })
  }

  const stopSharing = () => {
    stopWatch.current?.()
    stopWatch.current = null
    setSharing(false)
    setConsent(false)
    updatePassenger(passenger.id, { status: 'online' })
  }

  const signOut = () => {
    if (sharing) stopSharing()
    setCurrentPassengerId(null)
    navigate('/passenger/login')
  }

  const mapPassengers = position ? [{ ...passenger, position: [position.latitude, position.longitude] }] : []

  return (
    <main className="passenger-home">
      <header className="passenger-home-header"><button className="passenger-brand" onClick={() => navigate('/')}><span className="brand-mark"><MapPin size={18} /></span> atlas<span>track</span></button><button className="signout-button" onClick={signOut}><LogOut size={15} /><span>Déconnexion</span></button></header>
      <div className="passenger-home-content">
        <div className="passenger-welcome"><div><p className="eyebrow">VOTRE ESPACE PERSONNEL</p><h1>Bonjour, {passenger.name.split(' ')[0]} <span>✦</span></h1><p>Gérez votre partage de position en toute transparence.</p></div><span className={`sharing-badge ${sharing ? 'is-sharing' : ''}`}><i />{sharing ? 'Partage actif' : 'Partage arrêté'}</span></div>
        <section className="passenger-account-card"><span className={`passenger-avatar ${passenger.color}`}>{passenger.initials}</span><div className="account-info"><strong>{passenger.name}</strong><span>{passenger.email}</span><small><Smartphone size={13} /> {passenger.phone}</small></div><span className="account-label"><ShieldCheck size={15} /> Compte vérifié</span></section>
        {sharing ? <section className="panel sharing-panel"><div className="sharing-header"><div><p className="eyebrow">SUIVI GPS</p><h2>Votre position est partagée</h2><p>Votre superviseur peut voir votre position actuelle.</p></div><span className="sharing-live"><i /> EN DIRECT</span></div>
          {error && <div className="error-banner">{error}</div>}{syncError && <div className="error-banner warning-banner">{syncError}</div>}
          {position ? <><div className="passenger-map-card"><PassengerMap passengers={mapPassengers} selectedId={passenger.id} height={250} route={route} /><div className="gps-coordinate"><MapPin size={14} /><span>{position.latitude.toFixed(5)}, {position.longitude.toFixed(5)}</span><small>Précision ±{Math.round(position.accuracy)} m</small></div></div><div className="tracking-session-info"><span><span className="green-check"><Check size={13} /></span> Signal GPS actif</span><span>Démarré à {startedAt?.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</span></div></> : <div className="gps-waiting"><span className="gps-spinner"><Compass size={23} /></span><strong>Recherche de votre position…</strong><span>Autorisez l’accès à la localisation dans votre navigateur.</span></div>}
          <button className="button button-danger stop-button" onClick={stopSharing}><Radio size={16} /> Arrêter le suivi</button>
        </section> : <section className="consent-panel"><span className="consent-icon"><MapPin size={22} /></span><p className="eyebrow">PARTAGE DE POSITION</p><h2>Vous gardez le contrôle</h2><p className="consent-intro">Votre position est partagée uniquement lorsque vous l’autorisez. Vous pouvez arrêter le suivi à tout moment.</p>
          <div className="consent-points"><div><span><MapPin size={16} /></span><p><strong>Pourquoi votre position ?</strong><small>Permettre à votre superviseur de suivre votre trajet et de veiller à votre sécurité.</small></p></div><div><span><LockKeyhole size={16} /></span><p><strong>Qui peut la consulter ?</strong><small>Uniquement le superviseur de votre compte. Vos données ne sont pas publiques.</small></p></div><div><span><Radio size={16} /></span><p><strong>Quand est-elle partagée ?</strong><small>Seulement pendant le suivi actif. Vous pouvez l’arrêter quand vous le souhaitez.</small></p></div></div>
          <label className="consent-checkbox"><input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} /><span>J’accepte de partager ma position GPS avec mon superviseur.</span></label>{error && <div className="error-banner">{error}</div>}
          <button className="button button-primary start-button" disabled={!consent} onClick={startSharing}>Accepter et démarrer le suivi <ChevronRight size={17} /></button><div className="consent-duration"><ShieldCheck size={14} /> Le suivi s’arrête dès que vous appuyez sur « Arrêter le suivi ».</div>
        </section>}
        <button className="back-link passenger-back" onClick={() => navigate('/')}><ArrowLeft size={15} /> Revenir à la page d’accueil</button>
      </div>
      <footer className="portal-footer">© 2026 AtlasTrack <span>•</span> Vos déplacements, votre choix.</footer>
    </main>
  )
}
