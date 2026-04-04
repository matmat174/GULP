import React, { useState, useEffect } from 'react';
import { MapPin, List, Plus, Search } from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { subscribeToAllBars } from '../services/barService';
import BarSearchModal from '../components/BarSearchModal';
import useGeolocation from '../hooks/useGeolocation';

// Recenter map when user location changes
function RecenterMap({ lat, lng }) {
  const map = useMap();
  useEffect(() => {
    if (lat && lng) map.setView([lat, lng], map.getZoom(), { animate: true });
  }, [lat, lng, map]);
  return null;
}

// Create custom icons for markers with glow
const createIcon = (isPartner) => {
  if (isPartner) {
    // Neon green with glow effect
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="36" height="44" viewBox="0 0 36 44">
      <defs>
        <filter id="glow"><feGaussianBlur stdDeviation="2.5" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      </defs>
      <path d="M18 2C10.27 2 4 8.27 4 16c0 10.5 14 26 14 26s14-15.5 14-26C32 8.27 25.73 2 18 2z" fill="#CEFF00" filter="url(#glow)" stroke="#000" stroke-width="1"/>
      <circle cx="18" cy="16" r="6" fill="#000"/>
    </svg>`;
    return L.divIcon({
      html: svg,
      iconSize: [36, 44],
      iconAnchor: [18, 44],
      popupAnchor: [0, -44],
      className: 'marker-partner',
    });
  }
  // Grey standard marker
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="40" viewBox="0 0 32 40">
    <path d="M16 2C9.37 2 4 7.37 4 14c0 9 12 24 12 24s12-15 12-24C28 7.37 22.63 2 16 2z" fill="#6B7280" stroke="#374151" stroke-width="1"/>
    <circle cx="16" cy="14" r="5" fill="#374151"/>
  </svg>`;
  return L.divIcon({
    html: svg,
    iconSize: [32, 40],
    iconAnchor: [16, 40],
    popupAnchor: [0, -40],
    className: 'marker-standard',
  });
};

export default function Discover() {
  const [view, setView] = useState('map'); // 'map' or 'list'
  const [bars, setBars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const userCoords = useGeolocation();
  const mapCenter = userCoords.lat && userCoords.lng 
    ? [userCoords.lat, userCoords.lng] 
    : [45.7640, 4.8357]; // Default to Lyon center

  // Subscribe to real-time bar updates
  useEffect(() => {
    setLoading(true);
    const unsubscribe = subscribeToAllBars((updatedBars) => {
      setBars(updatedBars);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleBarAdded = (newBar) => {
    console.log('Bar added:', newBar);
  };

  const openGoogleMaps = (lat, lng) => {
    window.open(`https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}&travelmode=walking`, '_blank', 'noopener');
  };

  if (view === 'list') {
    return (
      <div className="h-full flex flex-col bg-black">
        {/* Header */}
        <div className="p-4 border-b border-zinc-800 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-[#CEFF00]">Bars Partenaires</h2>
          <div className="flex gap-2">
            <button
              onClick={() => setView('map')}
              className="p-2 bg-[#CEFF00] text-black rounded-lg hover:bg-[#BFEB00] transition"
              title="Voir la carte"
            >
              <MapPin size={20} />
            </button>
            <button
              onClick={() => setIsModalOpen(true)}
              className="p-2 bg-[#CEFF00] text-black rounded-lg hover:bg-[#BFEB00] transition"
              title="Rechercher / Ajouter un bar"
            >
              <Search size={20} />
            </button>
          </div>
        </div>

        {/* Bars List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {loading && !bars.length ? (
            <div className="flex items-center justify-center h-full text-zinc-400">
              <p>Chargement des bars...</p>
            </div>
          ) : bars.length === 0 ? (
            <div className="flex items-center justify-center h-full text-zinc-400">
              <p>Aucun bar trouvé</p>
            </div>
          ) : (
            bars.map((bar) => (
              <div
                key={bar.id}
                className="bg-zinc-900 border-2 border-zinc-800 rounded-2xl p-4 hover:border-[#CEFF00] transition"
              >
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h3 className="text-lg font-bold text-white">{bar.name}</h3>
                    <p className="text-sm text-zinc-400">{bar.address}</p>
                    <p className="text-sm text-zinc-500">{bar.city}</p>
                  </div>
                  {bar.isPartner && (
                    <span className="bg-[#CEFF00] text-black text-xs font-bold px-2 py-1 rounded">
                      Partenaire
                    </span>
                  )}
                </div>
                {bar.offer && (
                  <p className="text-sm text-[#CEFF00] font-semibold mb-3">{bar.offer}</p>
                )}
                <button
                  onClick={() => openGoogleMaps(bar.lat, bar.lng)}
                  className="w-full bg-[#CEFF00] text-black font-bold py-2 rounded-lg hover:bg-[#BFEB00] transition"
                >
                  Guide-moi
                </button>
              </div>
            ))
          )}
        </div>

        <BarSearchModal 
          isOpen={isModalOpen} 
          onClose={() => setIsModalOpen(false)}
          onBarAdded={handleBarAdded}
        />
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-black relative">
      {/* Map View */}
      <div className="flex-1 relative">
        <MapContainer
          center={mapCenter}
          zoom={15}
          style={{ height: '100%', width: '100%' }}
          className="z-10"
        >
          {userCoords.lat && userCoords.lng && (
            <RecenterMap lat={userCoords.lat} lng={userCoords.lng} />
          )}
          <TileLayer
            url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
            maxZoom={19}
          />
          
          {/* User location marker */}
          {userCoords.lat && userCoords.lng && (
            <Marker
              position={[userCoords.lat, userCoords.lng]}
              icon={L.icon({
                iconUrl: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIzMiIgaGVpZ2h0PSIzMiIgdmlld0JveD0iMCAwIDI0IDI0Ij48Y2lyY2xlIGN4PSIxMiIgY3k9IjEyIiByPSI2IiBmaWxsPSIjRkZDQjMxIiBzdHJva2U9IiMwMDAwMDAiIHN0cm9rZS13aWR0aD0iMiIvPjwvc3ZnPg==',
                iconSize: [32, 32],
                iconAnchor: [16, 16],
              })}
            >
              <Popup>Tu es ici</Popup>
            </Marker>
          )}

          {/* Bar markers */}
          {bars.map((bar) => (
            <Marker
              key={bar.id}
              position={[bar.lat, bar.lng]}
              icon={createIcon(bar.isPartner)}
            >
              <Popup>
                <div className="w-56">
                  <h4 className="font-bold text-sm mb-0.5" style={{ color: '#CEFF00' }}>{bar.name}</h4>
                  <p className="text-xs mb-1" style={{ color: '#aaa' }}>{bar.address}</p>
                  {bar.isPartner && bar.offer && (
                    <p className="text-xs font-semibold mb-2" style={{ color: '#CEFF00' }}>{bar.offer}</p>
                  )}
                  <button
                    onClick={() => openGoogleMaps(bar.lat, bar.lng)}
                    style={{ background: '#CEFF00', color: '#000', fontWeight: 'bold', padding: '6px 0', borderRadius: '8px', width: '100%', fontSize: '13px', border: 'none', cursor: 'pointer' }}
                  >
                    Naviguer 🧭
                  </button>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>

      {/* Control Buttons */}
      <div className="absolute bottom-8 right-4 flex flex-col gap-3 z-40">
        <button
          onClick={() => setIsModalOpen(true)}
          className="p-3 bg-[#CEFF00] text-black rounded-full hover:bg-[#BFEB00] transition shadow-lg shadow-[#CEFF00]/20"
          title="Rechercher un bar"
        >
          <Search size={22} />
        </button>
        <button
          onClick={() => setView('list')}
          className="p-3 bg-zinc-800 text-white rounded-full hover:bg-zinc-700 transition shadow-lg"
          title="Voir la liste"
        >
          <List size={22} />
        </button>
      </div>

      <BarSearchModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)}
        onBarAdded={handleBarAdded}
      />
    </div>
  );
}
