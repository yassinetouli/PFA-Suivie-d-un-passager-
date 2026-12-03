import { api } from './api'

export const locationService = {
  update: (position) => api.post('/locations', position),
  history: (passengerId) => api.get(`/passengers/${passengerId}/locations`),
  watch: (passengerId, onPosition, onError, onSyncError) => {
    if (!navigator.geolocation) {
      onError(new Error('La géolocalisation n’est pas disponible sur cet appareil.'))
      return () => {}
    }

    let latestPosition
    let sending = false
    let watchId
    let sendTimer
    const stop = () => {
      if (watchId !== undefined) navigator.geolocation.clearWatch(watchId)
      if (sendTimer !== undefined) window.clearInterval(sendTimer)
    }
    watchId = navigator.geolocation.watchPosition(
      ({ coords, timestamp }) => {
        latestPosition = {
          latitude: coords.latitude,
          longitude: coords.longitude,
          accuracy: coords.accuracy,
          timestamp: new Date(timestamp).toISOString(),
        }
        onPosition(latestPosition)
      },
      (error) => {
        stop()
        onError(error)
      },
      { enableHighAccuracy: true, maximumAge: 3000, timeout: 15000 },
    )
    sendTimer = import.meta.env.VITE_API_URL ? window.setInterval(async () => {
      if (!latestPosition || sending) return
      sending = true
      try {
        await locationService.update({ passengerId, ...latestPosition })
      } catch (error) {
        onSyncError(error)
      } finally {
        sending = false
      }
    }, 3000) : null

    return stop
  },
}
