import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L, { LatLngExpression } from 'leaflet';
import { useAppContext } from '../context/AppContext';

// Fix for default marker icon
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});

L.Marker.prototype.options.icon = DefaultIcon;

interface MapComponentProps {
  center?: LatLngExpression;
  zoom?: number;
  markers?: { position: any; popup?: string }[];
}

const RecenterMap = ({ center }: { center: LatLngExpression }) => {
  const map = useMap();
  useEffect(() => {
    map.setView(center as L.LatLngExpression);
  }, [center, map]);
  return null;
};

const MapComponent: React.FC<MapComponentProps> = ({ 
  center,
  zoom = 13,
  markers = []
}) => {
  const { mapConfig } = useAppContext();
  
  // Use context default center if prop is not provided
  const mapCenter = center || (mapConfig.defaultCenter as any);

  if (mapConfig.provider === 'google') {
    return (
      <div className="w-full h-full bg-slate-100 flex items-center justify-center relative overflow-hidden">
        {mapConfig.apiKey ? (
          <iframe
            width="100%"
            height="100%"
            style={{ border: 0 }}
            loading="lazy"
            allowFullScreen
            referrerPolicy="no-referrer-when-downgrade"
            src={`https://www.google.com/maps/embed/v1/view?key=${mapConfig.apiKey}&center=${mapCenter[0]},${mapCenter[1]}&zoom=${zoom}&maptype=roadmap`}
          ></iframe>
        ) : (
          <div className="text-center p-6">
            <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl font-bold">G</div>
            <h3 className="text-lg font-bold text-slate-900">Google Maps Provider</h3>
            <p className="text-sm text-slate-500 mt-2">Please configure your API Key in Admin Panel &gt; Map Settings</p>
          </div>
        )}
        
        {/* Mock markers overlay for iframe mode (visual only) */}
        {mapConfig.apiKey && markers.map((marker, idx) => (
           <div 
             key={idx}
             className="absolute w-4 h-4 bg-red-500 rounded-full border-2 border-white shadow-lg transform -translate-x-1/2 -translate-y-1/2"
             style={{ 
               left: '50%', 
               top: '50%',
               // Note: Real marker positioning on iframe is impossible without JS API. 
               // This is just a visual indicator for the center.
             }} 
           />
        ))}
      </div>
    );
  }

  return (
    <MapContainer center={mapCenter as any} zoom={zoom} scrollWheelZoom={false} style={{ height: '100%', width: '100%' }}>
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <RecenterMap center={mapCenter as any} />
      {markers.map((marker, idx) => (
        <Marker key={idx} position={marker.position as any}>
          {marker.popup && <Popup>{marker.popup}</Popup>}
        </Marker>
      ))}
    </MapContainer>
  );
};

export default MapComponent;
