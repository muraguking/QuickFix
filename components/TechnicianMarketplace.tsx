
import React, { useState, useEffect, useMemo } from 'react';
import { Technician, Product, Booking } from '../types';
import { Star, Video, MapPin, CheckCircle, Loader2, BadgeCheck, ShoppingBag, ChevronRight, MessageCircle, Circle, Navigation, Clock, ShieldCheck, Phone, Heart } from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import PaymentGateway from './PaymentGateway';
import { MOCK_TECHS, MOCK_PRODUCTS } from '../constants';

// Custom marker icon for technicians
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
            <div class="w-6 h-6 bg-blue-500 rounded-full border-4 border-white shadow-lg animate-pulse"></div>
          </div>`,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
  });
};

const MapRecenter = ({ lat, lng }: { lat: number, lng: number }) => {
  const map = useMap();
  useEffect(() => {
    map.setView([lat, lng], 14);
  }, [lat, lng, map]);
  return null;
};

interface TechnicianMarketplaceProps {
  onBack: () => void;
  categoryFilter?: string;
  onOpenChat: (session: any) => void;
  onRequestBooking: (tech: Technician) => void;
}

const TechnicianMarketplace: React.FC<TechnicianMarketplaceProps> = ({ onBack, categoryFilter, onOpenChat, onRequestBooking }) => {
  const [locationStatus, setLocationStatus] = useState<'loading' | 'found' | 'error'>('loading');
  const [technicians, setTechnicians] = useState<Technician[]>([]);
  const [selectedTech, setSelectedTech] = useState<Technician | null>(null);
  const [showGateway, setShowGateway] = useState(false);
  const [viewMode, setViewMode] = useState<'list' | 'map'>('list');
  const [userLocation, setUserLocation] = useState<{ lat: number, lng: number }>({ lat: 40.7128, lng: -74.0060 });
  const [favorites, setFavorites] = useState<Set<string>>(new Set());

  useEffect(() => {
    const syncFavorites = () => {
      const stored = localStorage.getItem('liked_experts');
      if (stored) {
        try {
          setFavorites(new Set(JSON.parse(stored)));
        } catch (e) {
          console.error("Failed to parse expert favorites", e);
        }
      }
    };

    syncFavorites();
    window.addEventListener('storage', syncFavorites);
    return () => window.removeEventListener('storage', syncFavorites);
  }, []);

  const toggleFavorite = (expertId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setFavorites(prev => {
      const next = new Set(prev);
      if (next.has(expertId)) {
        next.delete(expertId);
      } else {
        next.add(expertId);
      }
      localStorage.setItem('liked_experts', JSON.stringify(Array.from(next)));
      window.dispatchEvent(new Event('storage'));
      return next;
    });
  };

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setUserLocation({ lat: latitude, lng: longitude });
          
          const techsWithDistance = MOCK_TECHS.map(tech => {
             // Simulate distance based on mock coords vs user location
             const dist = (Math.sqrt(Math.pow(tech.lat - latitude, 2) + Math.pow(tech.lng - longitude, 2)) * 69).toFixed(1);
             return { ...tech, distance: parseFloat(dist) };
          }).sort((a, b) => (a.distance || 0) - (b.distance || 0));

          const filtered = categoryFilter 
            ? techsWithDistance.filter(t => t.specialty.toLowerCase().includes(categoryFilter.toLowerCase()))
            : techsWithDistance;

          setTechnicians(filtered.length > 0 ? filtered : techsWithDistance);
          setLocationStatus('found');
        },
        () => {
          setTechnicians(MOCK_TECHS.map(t => ({...t, distance: 2.5})));
          setLocationStatus('error');
        }
      );
    } else {
      setLocationStatus('error');
      setTechnicians(MOCK_TECHS);
    }
  }, [categoryFilter]);

  const handleRequestNow = (tech: Technician) => {
    onRequestBooking(tech);
  };

  const handleStartChat = () => {
    if (!selectedTech) return;
    onOpenChat({
      id: Date.now().toString(),
      expertId: selectedTech.id,
      expertName: selectedTech.name,
      messages: [],
      isLocationShared: false
    });
  };

  if (selectedTech) {
    const techProducts = MOCK_PRODUCTS.filter(p => p.sellerId === selectedTech.id);

    return (
      <div className="min-h-screen bg-surface pb-32 animate-slide-in-right transition-colors duration-300">
         <div className="sticky top-0 bg-surface/80 backdrop-blur-md z-10 px-6 py-4 border-b border-outline/10 flex items-center justify-between">
            <button onClick={() => setSelectedTech(null)} className="p-2 -ml-2 text-surface-onVariant hover:bg-surface-variant rounded-m3-full transition-colors">
               <ChevronRight className="rotate-180" size={24} />
            </button>
            <h2 className="font-bold text-surface-on">Expert Details</h2>
            <button 
              onClick={(e) => toggleFavorite(selectedTech.id, e)}
              className={`p-2 bg-surface-variant rounded-m3-full transition-all active:scale-90 ${
                favorites.has(selectedTech.id) ? 'text-primary' : 'text-surface-onVariant hover:text-error'
              }`}
            >
               <Heart size={20} fill={favorites.has(selectedTech.id) ? "currentColor" : "none"} />
            </button>
         </div>

         <div className="p-6">
            <div className="flex items-center space-x-5 mb-8">
               <div className="relative">
                  <img src={selectedTech.avatarUrl} alt={selectedTech.name} className="w-24 h-24 rounded-m3-xl object-cover ring-4 ring-surface-variant shadow-md" />
                  {selectedTech.isVerified && (
                     <div className="absolute -top-2 -right-2 bg-primary text-primary-on p-1 rounded-m3-full border-2 border-surface shadow-sm">
                        <BadgeCheck size={16} fill="currentColor" />
                     </div>
                  )}
               </div>
               <div>
                  <h2 className="text-2xl font-black text-surface-on flex items-center gap-2">
                    {selectedTech.name}
                  </h2>
                  <div className="flex items-center gap-2">
                    <p className="text-primary font-bold text-sm uppercase tracking-wide">{selectedTech.specialty} Specialist</p>
                    <span className={`flex items-center gap-1 text-[10px] font-black uppercase tracking-widest ${selectedTech.isOnline ? 'text-primary' : 'text-surface-onVariant'}`}>
                      <Circle size={8} fill="currentColor" />
                      {selectedTech.isOnline ? 'Online' : 'Offline'}
                    </span>
                  </div>
                  <div className="flex items-center text-secondary text-sm mt-1 font-bold">
                     <Star size={14} fill="currentColor" />
                     <span className="ml-1">{selectedTech.rating}</span>
                     <span className="text-surface-onVariant ml-1 font-medium">({selectedTech.reviews} reviews)</span>
                  </div>
               </div>
            </div>

            <div className="grid grid-cols-2 gap-3 mb-10">
               <button onClick={handleStartChat} className="bg-[#0a1917] text-white p-4 rounded-m3-xl flex flex-col items-center gap-2 shadow-lg shadow-primary/10 active:scale-95 transition-all">
                  <MessageCircle size={24} />
                  <span className="text-xs font-bold uppercase tracking-widest">Message</span>
               </button>
               <button className="bg-surface border-2 border-outline/10 text-surface-on p-4 rounded-m3-xl flex flex-col items-center gap-2 active:scale-95 transition-all">
                  <Video size={24} />
                  <span className="text-xs font-bold uppercase tracking-widest">Video Call</span>
               </button>
            </div>

            <div className="bg-primary-container p-6 rounded-m3-xl border border-primary/10 mb-10 shadow-inner">
               <div className="flex items-center gap-3 mb-4">
                  <Navigation className="text-primary" size={20} />
                  <h3 className="font-bold text-primary-onContainer text-lg">In-Person Repair</h3>
               </div>
               <div className="flex justify-between items-center mb-6">
                  <div>
                    <p className="text-primary-onContainer/70 text-sm font-medium">Estimated Arrival: 15-20 min</p>
                    <p className="text-2xl font-black text-primary-onContainer">${selectedTech.price.toFixed(2)}/hr</p>
                  </div>
                  <button 
                    onClick={() => handleRequestNow(selectedTech)}
                    className="bg-primary text-primary-on px-8 py-4 rounded-m3-full font-bold shadow-xl shadow-primary/30 active:scale-95 transition-all flex items-center gap-2"
                  >
                    Request Now
                  </button>
               </div>
               <div className="flex items-center gap-2 text-[10px] text-primary-onContainer/60 font-bold uppercase tracking-widest">
                  <ShieldCheck size={12} />
                  Secure Payment & Verified Experts
               </div>
            </div>

            {techProducts.length > 0 && (
               <div className="mb-10">
                  <div className="flex justify-between items-center mb-4">
                     <h3 className="font-bold text-surface-on text-lg">Expert's Shop</h3>
                     <div className="text-[10px] font-black bg-secondary-container text-secondary-onContainer px-2 py-1 rounded-m3-sm">PARTS & TOOLS</div>
                  </div>
                  <div className="flex gap-4 overflow-x-auto pb-4 no-scrollbar">
                     {techProducts.map(p => (
                        <div key={p.id} className="min-w-[160px] bg-surface border border-outline/10 rounded-m3-xl p-3 shadow-sm flex flex-col items-start">
                           <img src={p.imageUrl} alt={p.name} className="w-full aspect-square object-cover rounded-m3-lg mb-3" />
                           <h4 className="font-bold text-sm text-surface-on mb-1 line-clamp-1">{p.name}</h4>
                           <p className="text-[10px] text-primary font-bold mb-2">${p.price.toFixed(2)}</p>
                           <button className="w-full bg-surface-variant text-surface-on py-2 rounded-m3-lg text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-1">
                              <ShoppingBag size={12} /> View
                           </button>
                        </div>
                     ))}
                  </div>
               </div>
            )}
         </div>
      </div>
    );
  }

  return (
    <div className="pb-32 min-h-screen bg-surface font-sans transition-colors duration-300">
      <div className="p-6">
        <div className="flex justify-between items-center mb-6 pt-2">
          <h2 className="text-3xl font-black text-surface-on tracking-tighter">Verified Experts</h2>
          <button onClick={onBack} className="p-2 bg-surface border border-outline/10 rounded-m3-full text-surface-onVariant hover:text-surface-on transition-colors">
             <ChevronRight className="rotate-180" size={20} />
          </button>
        </div>

        <div className="flex bg-surface-variant p-1 rounded-m3-xl mb-6">
          <button 
            onClick={() => setViewMode('list')}
            className={`flex-1 py-2 rounded-m3-lg text-xs font-bold transition-all ${viewMode === 'list' ? 'bg-surface text-surface-on shadow-sm' : 'text-surface-onVariant'}`}
          >
            List View
          </button>
          <button 
            onClick={() => setViewMode('map')}
            className={`flex-1 py-2 rounded-m3-lg text-xs font-bold transition-all ${viewMode === 'map' ? 'bg-surface text-surface-on shadow-sm' : 'text-surface-onVariant'}`}
          >
            Map View
          </button>
        </div>

        {categoryFilter && (
           <div className="bg-primary text-primary-on px-5 py-3 rounded-m3-xl text-sm mb-6 flex items-center justify-between shadow-lg shadow-primary/20">
              <div className="flex items-center gap-2">
                 <CheckCircle size={18} />
                 <span className="font-bold">Nearby {categoryFilter} pros</span>
              </div>
              <span className="bg-primary-on/20 px-2 py-0.5 rounded-m3-full text-[10px] font-black">ACTIVE FILTER</span>
           </div>
        )}

        <div className="flex items-center justify-between mb-4 px-1">
           <p className="text-surface-onVariant text-[10px] font-black uppercase tracking-widest">
             {locationStatus === 'loading' ? 'Searching Pros...' : `${technicians.length} Experts found`}
           </p>
           {locationStatus === 'loading' && <Loader2 size={16} className="animate-spin text-primary" />}
        </div>
      </div>

      {viewMode === 'map' ? (
        <div className="px-6 h-[50vh] relative">
          <div className="w-full h-full rounded-m3-xl overflow-hidden shadow-xl border-4 border-surface-variant">
            <MapContainer center={[userLocation.lat, userLocation.lng]} zoom={14} className="w-full h-full">
              <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              <MapRecenter lat={userLocation.lat} lng={userLocation.lng} />
              <Marker position={[userLocation.lat, userLocation.lng]} icon={UserMarker()}>
                <Popup>You are here</Popup>
              </Marker>
              {technicians.map(tech => (
                <Marker 
                  key={tech.id} 
                  position={[tech.lat, tech.lng]} 
                  icon={createTechIcon(tech.avatarUrl)}
                  eventHandlers={{
                    click: () => setSelectedTech(tech)
                  }}
                >
                  <Popup>
                    <div className="p-1">
                      <p className="font-bold text-sm">{tech.name}</p>
                      <p className="text-xs text-primary">{tech.specialty}</p>
                    </div>
                  </Popup>
                </Marker>
              ))}
            </MapContainer>
          </div>
          <div className="absolute bottom-10 left-1/2 -translate-x-1/2 z-[1000] w-full px-10">
             <div className="bg-surface/90 backdrop-blur-md p-4 rounded-m3-xl shadow-2xl border border-outline/10 flex items-center justify-between animate-scale-up">
                <div className="flex items-center gap-3">
                   <div className="w-10 h-10 bg-primary/10 text-primary rounded-m3-full flex items-center justify-center">
                      <Navigation size={20} />
                   </div>
                   <div>
                      <p className="text-[10px] font-black text-surface-onVariant uppercase">Quickest Match</p>
                      <p className="text-sm font-bold text-surface-on">12 mins away</p>
                   </div>
                </div>
                <button className="bg-primary text-primary-on px-4 py-2 rounded-m3-full text-xs font-bold">
                   Auto Match
                </button>
             </div>
          </div>
        </div>
      ) : (
        <div className="grid gap-4 px-6">
          {technicians.map((tech) => (
            <button 
              key={tech.id} 
              onClick={() => setSelectedTech(tech)} 
              className="bg-surface-variant rounded-m3-xl shadow-sm p-4 flex items-center space-x-4 border border-outline/5 active:scale-[0.98] transition-all text-left hover:shadow-md group"
            >
              <div className="relative">
                <img src={tech.avatarUrl} alt={tech.name} className="w-16 h-16 rounded-m3-lg object-cover ring-2 ring-surface" />
                {tech.isOnline && (
                  <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-primary border-2 border-surface rounded-m3-full shadow-sm animate-pulse-fast"></div>
                )}
              </div>
              <div className="flex-1">
                <div className="flex justify-between items-start">
                  <h3 className="font-bold text-surface-on group-hover:text-primary transition-colors flex items-center gap-1">
                     {tech.name}
                     {tech.isVerified && <BadgeCheck size={14} className="text-primary" fill="currentColor" />}
                  </h3>
                  <div className="flex items-center text-secondary text-xs font-bold">
                    <Star size={12} fill="currentColor" />
                    <span className="ml-1">{tech.rating}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2 mt-0.5">
                  <p className="text-xs text-primary font-bold uppercase tracking-wide">{tech.specialty}</p>
                  <span className={`flex items-center gap-1 text-[8px] font-black uppercase tracking-widest ${tech.isOnline ? 'text-primary' : 'text-surface-onVariant'}`}>
                    <Circle size={6} fill="currentColor" />
                    {tech.isOnline ? 'Online' : 'Offline'}
                  </span>
                </div>
                <div className="flex items-center text-surface-onVariant text-[10px] font-bold mt-1 uppercase">
                   <MapPin size={10} className="mr-1" />
                   {tech.distance} miles
                </div>
              </div>
              <div className="flex flex-col items-end gap-1">
                 <button 
                  onClick={(e) => toggleFavorite(tech.id, e)}
                  className={`p-2 rounded-m3-full transition-all active:scale-90 mb-1 ${
                    favorites.has(tech.id) 
                      ? 'text-primary scale-110' 
                      : 'text-surface-onVariant hover:text-error'
                  }`}
                 >
                    <Heart size={18} fill={favorites.has(tech.id) ? "currentColor" : "none"} />
                 </button>
                 <span className="font-black text-surface-on">${tech.price}</span>
                 <div className="p-2 bg-primary-container text-primary-onContainer rounded-m3-lg group-hover:bg-primary group-hover:text-primary-on transition-colors">
                    <ChevronRight size={16} />
                 </div>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default TechnicianMarketplace;
