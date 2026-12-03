import { useEffect } from 'react'
import { CircleMarker, MapContainer, Polyline, TileLayer, Tooltip, useMap } from 'react-leaflet'

function MapFocus({ position }) {
  const map = useMap()

  useEffect(() => {
    if (position) map.flyTo(position, Math.max(map.getZoom(), 14), { duration: 0.8 })
  }, [map, position])

  return null
}

export default function PassengerMap({ passengers, selectedId, onSelect, height = 390, route = [] }) {
  const selected = passengers.find((passenger) => passenger.id === selectedId)
  const center = selected?.position || [33.5899, -7.6039]

  return (
    <div className="map-frame" style={{ height }}>
      <MapContainer center={center} zoom={13} scrollWheelZoom className="leaflet-map">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <MapFocus position={selected?.position} />
        {route.length > 1 && <Polyline positions={route} pathOptions={{ color: '#2367e8', weight: 4 }} />}
        {passengers.map((passenger) => (
          <CircleMarker
            key={passenger.id}
            center={passenger.position}
            radius={selectedId === passenger.id ? 10 : 7}
            pathOptions={{
              color: '#fff',
              weight: 3,
              fillColor: passenger.status === 'tracking' ? '#22a06b' : '#2367e8',
              fillOpacity: 1,
            }}
            eventHandlers={{ click: () => onSelect?.(passenger.id) }}
          >
            <Tooltip direction="top" offset={[0, -8]}>{passenger.name}</Tooltip>
          </CircleMarker>
        ))}
      </MapContainer>
      <div className="map-zoom-label"><span className="live-dot" /> Carte en direct</div>
    </div>
  )
}
