import { useState, useEffect } from 'react';

// hook that watches user's position and returns coords {lat,lng}
export default function useGeolocation() {
  const [coords, setCoords] = useState({ lat: null, lng: null });

  useEffect(() => {
    if (!navigator.geolocation) return;

    const watcher = navigator.geolocation.watchPosition(
      (pos) => {
        const { latitude: lat, longitude: lng } = pos.coords;
        setCoords({ lat, lng });
      },
      (err) => console.error('geolocation error', err),
      { enableHighAccuracy: true, maximumAge: 10000, timeout: 10000 }
    );

    return () => navigator.geolocation.clearWatch(watcher);
  }, []);

  return coords;
}
