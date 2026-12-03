import { useMemo, useState } from 'react'
import { useLocation, useNavigate, useOutletContext } from 'react-router-dom'
import { ArrowRight, Eye, Plus, Search, Trash2, UserRoundPen } from 'lucide-react'
import { statusLabels } from '../data/demoPassengers'

const initialForm = { name: '', email: '', phone: '', password: '' }

function PassengerForm({ passenger, onClose, onSave }) {
  const [form, setForm] = useState(passenger ? { ...passenger, password: '' } : initialForm)
  const [error, setError] = useState('')

  const submit = async (event) => {
    event.preventDefault()
    if (!form.name.trim() || !form.email.trim() || !form.phone.trim() || (!passenger && !form.password)) {
      setError('Veuillez renseigner tous les champs obligatoires.')
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      setError('Veuillez saisir une adresse email valide.')
      return
    }
    try {
      await onSave(form)
    } catch (saveError) {
      setError(saveError.response?.data?.message || saveError.message || 'Impossible d’enregistrer ce passager.')
    }
  }

  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <form className="modal-card" onSubmit={submit}>
        <div className="modal-heading"><div><span className="modal-icon"><UserRoundPen size={19} /></span><h2>{passenger ? 'Modifier le passager' : 'Créer un passager'}</h2><p>Les informations du compte passager.</p></div><button type="button" className="close-button" onClick={onClose}>×</button></div>
        <label>Nom complet<input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Ex. Yasmine Amrani" autoFocus /></label>
        <label>Adresse email<input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="nom@exemple.com" /></label>
        <label>Numéro de téléphone<input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+212 6 00 00 00 00" /></label>
        {!passenger && <label>Mot de passe initial<input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="8 caractères minimum" minLength={8} /></label>}
        {error && <p className="form-error">{error}</p>}
        <div className="modal-actions"><button type="button" className="button button-quiet" onClick={onClose}>Annuler</button><button type="submit" className="button button-primary">{passenger ? 'Enregistrer' : 'Créer le compte'}</button></div>
      </form>
    </div>
  )
}

export default function Passengers() {
  const location = useLocation()
  const { passengers, createPassenger, updatePassenger, deletePassenger, setSelectedId } = useOutletContext()
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [modal, setModal] = useState(() => location.pathname.endsWith('/new') ? {} : null)
  const [selectedDetails, setSelectedDetails] = useState(null)
  const navigate = useNavigate()
  const filtered = useMemo(() => passengers.filter((p) => {
    const matchesText = `${p.name} ${p.email} ${p.phone}`.toLowerCase().includes(query.toLowerCase())
    return matchesText && (statusFilter === 'all' || p.status === statusFilter)
  }), [passengers, query, statusFilter])

  const save = async (values) => {
    if (modal?.id) await updatePassenger(modal.id, values)
    else await createPassenger(values)
    setModal(null)
  }

  return (
    <>
      <div className="page-heading"><div><p className="eyebrow">GESTION DES COMPTES</p><h1>Passagers</h1><p className="page-subtitle">Gérez les comptes et les informations de vos passagers.</p></div><button className="button button-primary" onClick={() => setModal({})}><Plus size={17} /> Nouveau passager</button></div>
      <section className="panel passengers-panel">
        <div className="passengers-toolbar"><div><h2>Tous les passagers <span className="count-badge">{passengers.length}</span></h2><p>Recherchez et gérez les comptes passagers</p></div><div className="table-filters"><label className="search-field"><Search size={16} /><input placeholder="Rechercher un passager..." value={query} onChange={(e) => setQuery(e.target.value)} /></label><select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} aria-label="Filtrer par statut"><option value="all">Tous les statuts</option><option value="tracking">En suivi</option><option value="online">En ligne</option><option value="offline">Hors ligne</option></select></div></div>
        <div className="table-wrap">
          <table><thead><tr><th>PASSAGER</th><th>EMAIL & TÉLÉPHONE</th><th>STATUT</th><th>DERNIÈRE POSITION</th><th>DERNIÈRE ACTIVITÉ</th><th /></tr></thead>
            <tbody>{filtered.map((p) => <tr key={p.id}>
              <td><span className="table-person"><span className={`passenger-avatar ${p.color} avatar-small`}>{p.initials}</span><strong>{p.name}</strong></span></td><td><span className="contact-stack">{p.email}<small>{p.phone}</small></span></td><td><span className={`status-pill status-${p.status}`}><i />{statusLabels[p.status]}</span></td><td><span className="location-cell">{p.position[0].toFixed(4)}, {p.position[1].toFixed(4)}</span></td><td><span className="last-seen">{p.lastSeen}</span></td>
              <td><div className="row-actions"><button title="Voir le profil" onClick={() => setSelectedDetails(p)}><Eye size={16} /></button><button title="Suivre" onClick={() => { setSelectedId(p.id); navigate('/supervisor/tracking') }}><MapPinIcon /></button><button title="Modifier" onClick={() => setModal(p)}><UserRoundPen size={15} /></button><button title="Supprimer" onClick={() => { if (window.confirm(`Supprimer le compte de ${p.name} ?`)) deletePassenger(p.id) }}><Trash2 size={15} /></button></div></td>
            </tr>)}</tbody>
          </table>
          {!filtered.length && <div className="empty-table">Aucun passager ne correspond à votre recherche.</div>}
        </div>
        <div className="table-pagination"><span>Affichage de <strong>{filtered.length}</strong> sur <strong>{passengers.length}</strong> passagers</span><span className="pagination-page">1</span></div>
      </section>
      {modal && <PassengerForm passenger={modal.id ? modal : null} onClose={() => setModal(null)} onSave={save} />}
      {selectedDetails && <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && setSelectedDetails(null)}><div className="modal-card details-card"><div className="modal-heading"><div><span className="modal-icon"><Eye size={18} /></span><h2>Informations du passager</h2></div><button className="close-button" onClick={() => setSelectedDetails(null)}>×</button></div><div className="detail-person"><span className={`passenger-avatar ${selectedDetails.color}`}>{selectedDetails.initials}</span><span><strong>{selectedDetails.name}</strong><Status status={selectedDetails.status} /></span></div><dl className="detail-list"><div><dt>Email</dt><dd>{selectedDetails.email}</dd></div><div><dt>Téléphone</dt><dd>{selectedDetails.phone}</dd></div><div><dt>Dernière position</dt><dd>{selectedDetails.position[0].toFixed(5)}, {selectedDetails.position[1].toFixed(5)}</dd></div><div><dt>Dernière activité</dt><dd>{selectedDetails.lastSeen}</dd></div></dl><button className="button button-primary full-button" onClick={() => { setSelectedId(selectedDetails.id); setSelectedDetails(null); navigate('/supervisor/tracking') }}>Afficher le suivi <ArrowRight size={16} /></button></div></div>}
    </>
  )
}

function Status({ status }) {
  return <span className={`status-pill status-${status}`}><i />{statusLabels[status]}</span>
}

function MapPinIcon() {
  return <ArrowRight size={15} />
}
