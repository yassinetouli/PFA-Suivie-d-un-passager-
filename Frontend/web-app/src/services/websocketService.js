export function subscribeToPassenger(passengerId, onPosition, onError) {
  const socketUrl = import.meta.env.VITE_WS_URL
  console.log(`Connecting to WebSocket: ${socketUrl}`)
  if (!socketUrl) return () => {}

  const socket = new WebSocket(`${socketUrl.replace(/\/$/, '')}/tracking/${passengerId}`)
  socket.addEventListener('message', (event) => {
    try {
      onPosition(JSON.parse(event.data))
    } catch (error) {
      onError?.(error)
    }
  })
  socket.addEventListener('error', () => onError?.(new Error('Connexion de suivi indisponible.')))

  return () => socket.close()
}
