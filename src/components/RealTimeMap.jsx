import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

const redIcon = L.icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-red.png',
  iconRetinaUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-red.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

const ClickHandler = ({ onLocationSelect }) => {
  useMapEvents({
    click(e) {
      const lat = e.latlng.lat;
      const lng = e.latlng.lng;
      // reverse geocode using Nominatim
      (async () => {
        try {
          const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}`);
          const data = await res.json();
          const address = data?.display_name || `Lat: ${lat.toFixed(4)}, Lng: ${lng.toFixed(4)}`;
          onLocationSelect({ lat, lng, address });
        } catch (err) {
          onLocationSelect({ lat, lng, address: `Lat: ${lat.toFixed(4)}, Lng: ${lng.toFixed(4)}` });
        }
      })();
    },
  });
  return null;
};

const RealTimeMap = ({ center = [19.076, 72.877], markers = [], selectedLocation = null, onLocationSelect = () => {} , height = '400px', zoom=13 }) => {
  const [mapKey, setMapKey] = useState(0);

  useEffect(() => {
    // force remount if center changes significantly
    setMapKey(k => k + 1);
  }, [center[0], center[1]]);

  return (
    <div style={{ height, width: '100%' }} className="rounded-2xl overflow-hidden">
      <MapContainer key={mapKey} center={center} zoom={zoom} style={{ height: '100%', width: '100%' }}>
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        {markers.map((m) => (
          <Marker key={m.id || `${m.lat}-${m.lng}`} position={[m.lat, m.lng]}>
            <Popup>
              <div className="max-w-xs">
                <strong>{m.type || 'Issue'}</strong>
                <div className="text-sm">{m.description}</div>
                <div className="text-xs text-gray-500 mt-1">{m.address}</div>
              </div>
            </Popup>
          </Marker>
        ))}

        {selectedLocation && (
          <Marker position={[selectedLocation.lat, selectedLocation.lng]} icon={redIcon}>
            <Popup>
              <div className="max-w-xs">
                <strong>Selected Location</strong>
                <div className="text-sm">{selectedLocation.address}</div>
              </div>
            </Popup>
          </Marker>
        )}

        <ClickHandler onLocationSelect={onLocationSelect} />
      </MapContainer>
    </div>
  );
};

export default RealTimeMap;
