import React from 'react';
import { useAuth } from '../hooks/useAuth';
import { useEmergencyRequests } from '../hooks/useEmergencyRequests';
import { useDonors } from '../hooks/useDonors';
import { MapView } from '../components/Map';

export function MapViewPage() {
  const { profile } = useAuth();
  const { requests } = useEmergencyRequests(profile);
  const { donors } = useDonors();

  const center = profile?.latitude && profile?.longitude 
    ? { lat: profile.latitude, lng: profile.longitude } 
    : { lat: 12.9716, lng: 77.5946 }; // Default to Bengaluru center

  return (
    <div className="h-screen w-full relative">
      <MapView center={center} donors={donors} requests={requests} />
      
      {/* Floating Header */}
      <div className="absolute top-6 left-6 right-6 z-10 flex gap-4">
        <div className="bg-white/80 backdrop-blur-md px-4 py-2 rounded-2xl shadow-lg border border-white/50 flex-1">
          <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Active Requests</p>
          <p className="font-bold text-gray-900">{requests.length} Nearby</p>
        </div>
        <div className="bg-white/80 backdrop-blur-md px-4 py-2 rounded-2xl shadow-lg border border-white/50 flex-1">
          <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Available Donors</p>
          <p className="font-bold text-gray-900">{donors.length} In Area</p>
        </div>
      </div>
    </div>
  );
}
