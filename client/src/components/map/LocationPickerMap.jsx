import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { MapPin, Navigation, X } from 'lucide-react';
import toast from 'react-hot-toast';

// Leaflet custom marker icon using standard SVG
const createCustomIcon = (color = '#166534') => {
  return L.divIcon({
    className: 'custom-leaflet-marker',
    html: `<div style="background-color: ${color}; width: 30px; height: 30px; border-radius: 50% 50% 50% 0; transform: rotate(-45deg); display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.3); border: 2px solid white;">
      <div style="width: 10px; height: 10px; background-color: white; border-radius: 50%; transform: rotate(45deg);"></div>
    </div>`,
    iconSize: [30, 30],
    iconAnchor: [15, 30],
    popupAnchor: [0, -30]
  });
};

const LocationPickerMap = ({
  latitude,
  longitude,
  onLocationChange,
  defaultCenter = [12.9716, 77.5946],
  height = '320px'
}) => {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markerRef = useRef(null);
  const [isLocating, setIsLocating] = useState(false);

  useEffect(() => {
    if (!mapContainerRef.current) return;

    // Center coordinates
    const initialLat = latitude ? parseFloat(latitude) : defaultCenter[0];
    const initialLng = longitude ? parseFloat(longitude) : defaultCenter[1];

    if (!mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current, {
        center: [initialLat, initialLng],
        zoom: latitude && longitude ? 15 : 13,
        scrollWheelZoom: false
      });

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
        maxZoom: 19
      }).addTo(map);

      // Click to pick location
      map.on('click', (e) => {
        const { lat, lng } = e.latlng;
        onLocationChange(parseFloat(lat.toFixed(6)), parseFloat(lng.toFixed(6)));
      });

      mapInstanceRef.current = map;
    }

    const map = mapInstanceRef.current;

    // Update or add marker
    if (latitude && longitude) {
      const pos = [parseFloat(latitude), parseFloat(longitude)];
      if (!markerRef.current) {
        markerRef.current = L.marker(pos, {
          icon: createCustomIcon(),
          draggable: true
        }).addTo(map);

        markerRef.current.on('dragend', (e) => {
          const { lat, lng } = e.target.getLatLng();
          onLocationChange(parseFloat(lat.toFixed(6)), parseFloat(lng.toFixed(6)));
        });
      } else {
        markerRef.current.setLatLng(pos);
      }
    } else if (markerRef.current) {
      map.removeLayer(markerRef.current);
      markerRef.current = null;
    }

    return () => {
      // Map cleanup on unmount
    };
  }, [latitude, longitude, onLocationChange]);

  // Clean up on component unmount
  useEffect(() => {
    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  const handleGetCurrentLocation = () => {
    if (!navigator.geolocation) {
      toast.error('Geolocation is not supported by your browser');
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setIsLocating(false);
        const { latitude: lat, longitude: lng } = position.coords;
        const roundedLat = parseFloat(lat.toFixed(6));
        const roundedLng = parseFloat(lng.toFixed(6));
        onLocationChange(roundedLat, roundedLng);

        if (mapInstanceRef.current) {
          mapInstanceRef.current.flyTo([roundedLat, roundedLng], 16, {
            animate: true,
            duration: 1
          });
        }
        toast.success('Location detected successfully!');
      },
      (error) => {
        setIsLocating(false);
        let msg = 'Unable to retrieve location';
        if (error.code === 1) msg = 'Location access denied by user';
        else if (error.code === 2) msg = 'Location position unavailable';
        else if (error.code === 3) msg = 'Location request timed out';
        toast.error(msg);
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  };

  const handleClearLocation = () => {
    onLocationChange(null, null);
    if (markerRef.current && mapInstanceRef.current) {
      mapInstanceRef.current.removeLayer(markerRef.current);
      markerRef.current = null;
    }
  };

  return (
    <div className="relative rounded-xl overflow-hidden border border-gray-200 shadow-sm bg-gray-50">
      <div className="absolute top-3 right-3 z-20 flex gap-2">
        <button
          type="button"
          onClick={handleGetCurrentLocation}
          disabled={isLocating}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-white/95 backdrop-blur-sm text-forest-800 text-xs font-semibold rounded-lg shadow-md hover:bg-forest-50 border border-gray-200 transition-all"
        >
          <Navigation className={`w-3.5 h-3.5 ${isLocating ? 'animate-spin' : ''}`} />
          {isLocating ? 'Locating...' : 'Use My GPS'}
        </button>

        {latitude && longitude && (
          <button
            type="button"
            onClick={handleClearLocation}
            className="flex items-center gap-1 px-2.5 py-1.5 bg-white/95 backdrop-blur-sm text-rose-600 text-xs font-medium rounded-lg shadow-md hover:bg-rose-50 border border-gray-200 transition-all"
            title="Clear map coordinates"
          >
            <X className="w-3.5 h-3.5" />
            Clear
          </button>
        )}
      </div>

      <div ref={mapContainerRef} style={{ height }} className="w-full z-10" />

      <div className="px-3 py-2 bg-gray-50 border-t border-gray-200 flex items-center justify-between text-xs text-gray-500">
        <span className="flex items-center gap-1">
          <MapPin className="w-3.5 h-3.5 text-forest-800" />
          {latitude && longitude
            ? `Selected: ${latitude}, ${longitude}`
            : 'Click on the map or use GPS to pick coordinates'}
        </span>
        <span className="text-gray-400">Drag pin to adjust</span>
      </div>
    </div>
  );
};

export default LocationPickerMap;
