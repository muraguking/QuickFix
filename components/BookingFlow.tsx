import React, { useState, useEffect } from 'react';
import { Technician, Booking } from '../types';
import { MapContainer, TileLayer, Marker, useMap } from 'react-leaflet';
import L from 'leaflet';
import { Phone, MessageCircle, X, ShieldCheck, Clock, Navigation, Star, CheckCircle2, Loader2 } from 'lucide-react';

const createTechIcon = (avatarUrl: string) => {
  return L.divIcon({
    className: 'custom-marker',
    html: `<div class="tech-marker">
            <div class="tech-avatar-marker">
              <img src="${avatarUrl}" />
            </div>
            <div class="w-3 h-3 bg-primary rounded-full -mt-1 border-2 border-white"></div>
          </div>`,
    iconSize: [40, 40],
    iconAnchor: [20, 40],
  });
};

const UserMarker = () => {
  return L.divIcon({
    className: 'custom-marker',
    html: `<div class="relative">
            <div class="w-6 h-6 bg-primary rounded-full border-4 border-white shadow-lg animate-pulse"></div>
          </div>`,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
  });
};

const MapRecenter = ({ lat, lng }: { lat: number, lng: number }) => {
  const map = useMap();
  useEffect(() => {
    map.setView([lat, lng], 15);
  }, [lat, lng, map]);
  return null;
};

interface BookingFlowProps {
  technician: Technician;
  onCancel: () => void;
  onComplete: () => void;
}

const BookingFlow: React.FC<BookingFlowProps> = ({ technician, onCancel, onComplete }) => {
  const [status, setStatus] = useState<'searching' | 'accepted' | 'arriving' | 'arrived'>('searching');
  const [userLocation] = useState({ lat: 40.7128, lng: -74.0060 });
  const [techLocation, setTechLocation] = useState({ lat: technician.lat, lng: technician.lng });
  const [eta, setEta] = useState(15);

  useEffect(() => {
    // Simulate searching
    const searchTimer = setTimeout(() => {
      setStatus('accepted');
    }, 3000);

    return () => clearTimeout(searchTimer);
  }, []);

  useEffect(() => {
    if (status === 'accepted') {
      // Simulate technician moving towards user
      const moveInterval = setInterval(() => {
        setTechLocation(prev => {
          const latDiff = userLocation.lat - prev.lat;
          const lngDiff = userLocation.lng - prev.lng;
          
          // Move 10% closer each step
          const newLat = prev.lat + latDiff * 0.1;
          const newLng = prev.lng + lngDiff * 0.1;
          
          // If very close, set status to arrived
          const dist = Math.sqrt(Math.pow(latDiff, 2) + Math.pow(lngDiff, 2));
          if (dist < 0.001) {
            setStatus('arrived');
            clearInterval(moveInterval);
            return userLocation;
          }

          setEta(prevEta => Math.max(1, Math.floor(prevEta - 1)));
          return { lat: newLat, lng: newLng };
        });
      }, 2000);

      return () => clearInterval(moveInterval);
    }
  }, [status, userLocation]);

  return (
    <div className="fixed inset-0 z-50 bg-surface flex flex-col animate-fade-in">
      {/* Map Header */}
      <div className="flex-1 relative">
        <MapContainer center={[userLocation.lat, userLocation.lng]} zoom={15} className="w-full h-full">
          <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          <Marker position={[userLocation.lat, userLocation.lng]} icon={UserMarker()} />
          {status !== 'searching' && (
            <Marker position={[techLocation.lat, techLocation.lng]} icon={createTechIcon(technician.avatarUrl)} />
          )}
          <MapRecenter lat={(userLocation.lat + techLocation.lat) / 2} lng={(userLocation.lng + techLocation.lng) / 2} />
        </MapContainer>

        {/* Top Overlay */}
        <div className="absolute top-6 left-6 right-6 z-[1000] flex justify-between items-start">
          <button 
            onClick={onCancel}
            className="p-3 bg-surface/90 backdrop-blur-md rounded-m3-full shadow-xl border border-outline/10 text-surface-on active:scale-95 transition-all"
          >
            <X size={24} />
          </button>
          
          <div className="bg-surface/90 backdrop-blur-md px-6 py-3 rounded-m3-xl shadow-xl border border-outline/10 flex items-center gap-3">
            <div className="w-2 h-2 bg-primary rounded-full animate-pulse"></div>
            <span className="text-sm font-black text-surface-on uppercase tracking-widest">
              {status === 'searching' ? 'Finding Expert...' : 
               status === 'accepted' ? 'Expert Heading Your Way' : 
               status === 'arriving' ? 'Expert is Nearby' : 'Expert Arrived'}
            </span>
          </div>
        </div>
      </div>

      {/* Bottom Sheet */}
      <div className="bg-surface rounded-t-m3-xl shadow-[0_-10px_40px_rgba(0,0,0,0.1)] p-6 pb-12 animate-slide-in-up border-t border-outline/5">
        <div className="w-12 h-1.5 bg-outline/20 rounded-full mx-auto mb-6"></div>

        {status === 'searching' ? (
          <div className="flex flex-col items-center py-10">
            <div className="relative mb-8">
              <div className="w-24 h-24 border-4 border-primary/20 border-t-primary rounded-full animate-spin"></div>
              <div className="absolute inset-0 flex items-center justify-center">
                <Navigation className="text-primary animate-pulse" size={32} />
              </div>
            </div>
            <h3 className="text-2xl font-black text-surface-on mb-2">Searching for {technician.specialty} Pros</h3>
            <p className="text-surface-onVariant text-sm font-medium">Matching you with the best nearby expert...</p>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="relative">
                  <img src={technician.avatarUrl} alt={technician.name} className="w-16 h-16 rounded-m3-xl object-cover ring-2 ring-primary/10" />
                  <div className="absolute -bottom-1 -right-1 bg-primary text-primary-on p-1 rounded-m3-full border-2 border-surface">
                    <BadgeCheck size={12} fill="currentColor" />
                  </div>
                </div>
                <div>
                  <h3 className="text-xl font-black text-surface-on">{technician.name}</h3>
                  <div className="flex items-center gap-2 text-xs font-bold text-surface-onVariant">
                    <Star size={14} className="text-secondary" fill="currentColor" />
                    <span>{technician.rating}</span>
                    <span className="text-outline">•</span>
                    <span>{technician.specialty}</span>
                  </div>
                </div>
              </div>
              <div className="text-right">
                <p className="text-[10px] font-black text-primary uppercase tracking-widest mb-1">Estimated Arrival</p>
                <div className="flex items-center justify-end gap-1 text-2xl font-black text-surface-on">
                  <Clock size={20} className="text-primary" />
                  {eta} <span className="text-sm font-bold ml-0.5">min</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button className="flex items-center justify-center gap-2 bg-surface-variant text-surface-on py-4 rounded-m3-xl font-bold active:scale-95 transition-all">
                <MessageCircle size={20} />
                Chat
              </button>
              <button className="flex items-center justify-center gap-2 bg-surface-variant text-surface-on py-4 rounded-m3-xl font-bold active:scale-95 transition-all">
                <Phone size={20} />
                Call
              </button>
            </div>

            <div className="bg-primary-container/30 p-4 rounded-m3-xl flex items-center justify-between border border-primary/5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-primary/10 text-primary rounded-m3-full flex items-center justify-center">
                  <ShieldCheck size={24} />
                </div>
                <div>
                  <p className="text-xs font-bold text-surface-on">Secure Payment</p>
                  <p className="text-[10px] text-surface-onVariant font-medium">Charged after repair is complete</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm font-black text-primary">${technician.price}/hr</p>
              </div>
            </div>

            {status === 'arrived' && (
              <button 
                onClick={onComplete}
                className="w-full bg-primary text-primary-on py-5 rounded-m3-full font-bold text-lg shadow-xl shadow-primary/20 animate-bounce-short"
              >
                Mark as Arrived
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

const BadgeCheck = ({ size, fill }: { size: number, fill: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={fill} xmlns="http://www.w3.org/2000/svg">
    <path d="M9 11L11 13L15 9M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

export default BookingFlow;
