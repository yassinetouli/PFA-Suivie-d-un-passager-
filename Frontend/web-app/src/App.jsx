import { useCallback, useEffect, useMemo, useState } from 'react'
import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router-dom'
import { initialPassengers } from './data/demoPassengers'
import SupervisorLayout from './layouts/SupervisorLayout'
import Dashboard from './pages/Dashboard'
import Passengers from './pages/Passengers'
import PassengerTracking from './pages/PassengerTracking'
import { PassengerHome, PassengerLogin } from './pages/PassengerPortal'
import { passengerService } from './services/passengerService'

const STORAGE_KEY = 'atlastrack.passengers'

function readPassengers() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    return stored ? JSON.parse(stored) : initialPassengers
  } catch (error) {
    console.error('Unable to read demo passenger data from local storage.', error)
    return initialPassengers
  }
}

function AppRoutes() {
  const [passengers, setPassengers] = useState(readPassengers)
  const [selectedId, setSelectedId] = useState(null)
  const [currentPassengerId, setCurrentPassengerId] = useState(null)
  const [notice, setNotice] = useState('')
  const updatePassengerPosition = useCallback((id, position) => {
    setPassengers((current) => current.map((passenger) => passenger.id === id ? {
      ...passenger,
      status: 'tracking',
      position,
      history: [...(passenger.history || [passenger.position]).slice(-19), position],
      updatedAt: new Date().toISOString(),
      lastSeen: 'À l’instant',
    } : passenger))
  }, [])

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(passengers))
  }, [passengers])

  useEffect(() => {
    if (import.meta.env.VITE_WS_URL) return undefined
    const timer = window.setInterval(() => {
      setPassengers((current) => current.map((passenger, index) => {
        if (passenger.status !== 'tracking') return passenger
        const time = Date.now() / 100000 + index
        const position = [passenger.position[0] + Math.sin(time) * 0.00004, passenger.position[1] + Math.cos(time) * 0.00004]
        return {
          ...passenger,
          position,
          history: [...(passenger.history || [passenger.position]).slice(-19), position],
          updatedAt: new Date().toISOString(),
          lastSeen: 'À l’instant',
        }
      }))
    }, 5000)
    return () => window.clearInterval(timer)
  }, [])

  const context = useMemo(() => ({
    passengers,
    selectedId,
    setSelectedId,
    currentPassengerId,
    setCurrentPassengerId,
    notice,
    clearNotice: () => setNotice(''),
    createPassenger: async (values) => {
      try {
        let result = {}
        if (import.meta.env.VITE_API_URL) {
          const response = await passengerService.create(values)
          result = response.data
        }
        const passenger = {
          ...values,
          ...result,
          id: result.id || `p-${Date.now()}`,
          status: 'offline',
          position: [33.5899, -7.6039],
          lastSeen: 'Jamais connecté',
          updatedAt: null,
          initials: values.name.split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase(),
          color: ['violet', 'blue', 'pink', 'orange'][passengers.length % 4],
        }
        delete passenger.password
        setPassengers((current) => [passenger, ...current])
        setNotice('Le compte passager a été créé.')
      } catch (error) {
        setNotice(error.response?.data?.message || 'Le compte n’a pas pu être créé. Vérifiez la connexion au serveur.')
        throw error
      }
    },
    updatePassenger: async (id, values) => {
      try {
        if (import.meta.env.VITE_API_URL) await passengerService.update(id, values)
        setPassengers((current) => current.map((passenger) => passenger.id === id ? { ...passenger, ...values } : passenger))
      } catch (error) {
        setNotice(error.response?.data?.message || 'Les informations du passager n’ont pas pu être mises à jour.')
        throw error
      }
    },
    updatePassengerPosition,
    deletePassenger: async (id) => {
      try {
        if (import.meta.env.VITE_API_URL) await passengerService.remove(id)
        setPassengers((current) => current.filter((passenger) => passenger.id !== id))
        setNotice('Le compte passager a été supprimé.')
      } catch (error) {
        setNotice(error.response?.data?.message || 'Le compte du passager n’a pas pu être supprimé.')
      }
    },
  }), [passengers, selectedId, currentPassengerId, notice, updatePassengerPosition])

  return <Outlet context={context} />
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppRoutes />}>
          <Route element={<SupervisorLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="supervisor/passengers" element={<Passengers />} />
            <Route path="supervisor/passengers/new" element={<Passengers />} />
            <Route path="supervisor/tracking" element={<PassengerTracking />} />
          </Route>
          <Route path="passenger/login" element={<PassengerLogin />} />
          <Route path="passenger" element={<PassengerHome />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
