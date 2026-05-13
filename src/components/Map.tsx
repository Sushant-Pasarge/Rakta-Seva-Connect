import React, { useState, Component, ErrorInfo, ReactNode } from 'react';
import { APIProvider, Map, AdvancedMarker, useAdvancedMarkerRef, InfoWindow, useMap } from '@vis.gl/react-google-maps';
import { UserProfile, EmergencyRequest } from '../types';
import { Heart, Activity, AlertCircle, Map as MapIcon, Zap, Info, Users, CheckCircle2, MapPin } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { db, auth } from '../lib/firebase';
import { doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { cn } from '../lib/utils';

const API_KEY = process.env.GOOGLE_MAPS_PLATFORM_KEY || '';
const hasValidKey = Boolean(API_KEY) && API_KEY !== 'YOUR_API_KEY';

interface MapViewProps {
  center: { lat: number; lng: number };
  donors?: UserProfile[];
  requests?: EmergencyRequest[];
}

interface ErrorBoundaryProps {
  children: ReactNode;
  onShowDemo: () => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

class MapErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false, error: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: any) {
    console.error("Map Error Boundary caught error:", error, errorInfo);
  }

  render() {
    const { hasError, error } = this.state;
    if (hasError) {
      return (
        <div className="flex flex-col items-center justify-center h-full bg-slate-50 p-8 text-center">
          <div className="w-16 h-16 bg-red-100 rounded-3xl flex items-center justify-center text-red-600 mb-6">
            <AlertCircle size={32} />
          </div>
          <h2 className="text-2xl font-black text-slate-900 mb-2">Live Map Unavailable</h2>
          <p className="text-slate-500 font-bold text-sm mb-8 max-w-xs mx-auto">
            {error?.message.includes('ApiNotActivatedMapError') 
              ? "The Maps JavaScript API is not yet activated in your project."
              : "A connection error occurred while loading map data."}
          </p>
          
          <div className="space-y-4 w-full max-w-sm">
            <button 
              onClick={() => (this as any).props.onShowDemo()}
              className="m3-btn-primary w-full py-4 text-sm rounded-2xl shadow-red-100 bg-red-600"
            >
              <Zap size={18} fill="currentColor" />
              Switch to Demo Map
            </button>
            <div className="p-4 bg-white rounded-2xl border border-slate-100 text-left">
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2 flex items-center gap-1">
                <Info size={12} /> Guided Fix
              </p>
              <p className="text-[11px] text-slate-500 font-bold leading-relaxed">
                Ensure "Maps JavaScript API" is ENABLED in Google Cloud Console.
              </p>
            </div>
          </div>
        </div>
      );
    }

    return (this as any).props.children;
  }
}

function MockMap({ center, donors, requests }: MapViewProps) {
  return (
    <div className="h-full w-full bg-slate-50 relative overflow-hidden flex items-center justify-center select-none">
      {/* Abstract Map Background */}
      <div className="absolute inset-0 opacity-10" 
           style={{ 
             backgroundImage: 'radial-gradient(#94a3b8 1.5px, transparent 1.5px)', 
             backgroundSize: '40px 40px' 
           }} 
      />
      
      <div className="relative z-10 text-center space-y-2 pointer-events-none">
        <MapIcon size={64} className="mx-auto text-slate-200 mb-4" />
        <h3 className="text-slate-400 font-black uppercase tracking-[0.2em] text-xs">Simulated Environment</h3>
        <p className="text-slate-300 font-bold text-[10px] uppercase tracking-widest">
           {donors?.length} Donors Detected • {requests?.length} Active Alerts
        </p>
      </div>

      {/* Simulated Donor Markers */}
      {donors?.map((donor, i) => (
        <motion.div
          key={donor.uid}
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: i * 0.1, type: 'spring' }}
          style={{ 
            position: 'absolute', 
            top: `${35 + (Math.sin(i * 150) * 25)}%`, 
            left: `${45 + (Math.cos(i * 500) * 35)}%` 
          }}
          className="group cursor-default"
        >
          <div className="bg-white p-1 rounded-full shadow-lg border-2 border-red-500 hover:scale-125 transition-transform duration-300">
            <Heart className="text-red-500 fill-red-500" size={16} />
          </div>
          <div className="absolute top-full mt-2 left-1/2 -translate-x-1/2 bg-white px-3 py-1.5 rounded-xl shadow-xl border border-slate-100 opacity-0 group-hover:opacity-100 whitespace-nowrap z-50 pointer-events-none transition-all scale-90 group-hover:scale-100">
             <p className="text-[10px] font-black text-slate-900">{donor.full_name}</p>
             <p className="text-[9px] font-bold text-red-600">{donor.blood_group} Donor</p>
          </div>
        </motion.div>
      ))}

      {/* Simulated request markers */}
      {requests?.map((req, i) => (
        <motion.div
          key={req.id}
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: [1, 1.1, 1], opacity: 1 }}
          transition={{ repeat: Infinity, duration: 2.5, delay: i * 0.7 }}
          style={{ 
            position: 'absolute', 
            top: `${50 + (Math.sin(i * 800) * 30)}%`, 
            left: `${35 + (Math.cos(i * 400) * 30)}%` 
          }}
          className="group cursor-pointer"
        >
          <div className="bg-red-600 p-2.5 rounded-[1.25rem] shadow-2xl border-4 border-white z-20 hover:bg-red-700 transition-colors">
            <Activity className="text-white" size={24} />
          </div>
          
          <div className="absolute top-full mt-3 left-1/2 -translate-x-1/2 bg-slate-900 px-5 py-4 rounded-[1.5rem] shadow-2xl opacity-0 group-hover:opacity-100 whitespace-nowrap z-50 transition-all pointer-events-auto border border-slate-700">
             <div className="flex items-center justify-between gap-3 mb-3">
               <span className="px-2 py-0.5 bg-red-500/20 text-red-400 text-[9px] font-black rounded-lg uppercase tracking-tighter">
                 {req.urgency}
               </span>
               <p className="text-[9px] font-bold text-slate-500 tracking-widest">DEMO</p>
             </div>
             
             <p className="text-sm font-black text-white mb-0.5">{req.patient_name}</p>
             <p className="text-xs font-bold text-red-500 mb-4">{req.blood_group} Needed</p>
             
             <button 
               onClick={(e) => {
                 e.stopPropagation();
                 alert("This is a demo marker. In live mode, this would commit your help to Firestore!");
               }}
               className="w-full bg-red-600 text-white p-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-red-700 active:scale-95 transition-all shadow-lg shadow-red-900/40"
             >
               <Heart size={12} fill="currentColor" />
               I'll Help
             </button>
          </div>
        </motion.div>
      ))}

      {/* Demo Status Bar */}
      <div className="absolute bottom-8 left-8 right-8 p-5 m3-card bg-white/80 backdrop-blur-md flex items-center justify-between border-slate-200/50 shadow-2xl">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600 border border-blue-100">
             <Users size={24} />
          </div>
          <div>
            <p className="text-sm font-black text-slate-900 leading-none mb-1">Demo Mode Active</p>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Guide Visualization</p>
          </div>
        </div>
        <button 
          onClick={() => window.location.reload()}
          className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl text-[10px] font-black uppercase tracking-widest transition-colors"
        >
          Try Live Map
        </button>
      </div>
    </div>
  );
}

export function MapView({ center, donors = [], requests = [] }: MapViewProps) {
  const [showDemo, setShowDemo] = useState(false);

  if (showDemo) {
    return <MockMap center={center} donors={donors} requests={requests} />;
  }

  if (!hasValidKey) {
    return (
      <div className="flex flex-col items-center justify-center h-full bg-slate-50 p-8 text-center">
        <div className="w-20 h-20 bg-blue-100 rounded-[2.5rem] flex items-center justify-center text-blue-600 mb-8 rotate-3">
          <MapIcon size={40} />
        </div>
        <h2 className="text-3xl font-black text-slate-900 tracking-tight mb-3">Live Visualization</h2>
        <p className="text-slate-500 font-bold text-sm mb-10 max-w-xs mx-auto">
          To see donors and emergencies on a live map, please configure your API key.
        </p>

        <div className="space-y-4 w-full max-w-sm">
          <button 
             onClick={() => setShowDemo(true)}
             className="m3-btn-primary w-full py-5 text-sm rounded-2xl shadow-blue-100 bg-blue-600"
          >
             <Zap size={18} fill="currentColor" />
             Enter Demo Map
          </button>
          <div className="pt-6 border-t border-slate-200 text-[10px] text-slate-400 font-bold uppercase tracking-widest text-center">
             GOOGLE_MAPS_PLATFORM_KEY missing
          </div>
        </div>
      </div>
    );
  }

  return (
    <MapErrorBoundary onShowDemo={() => setShowDemo(true)}>
      <APIProvider apiKey={API_KEY} version="weekly" libraries={['marker']}>
        <div className="h-full w-full relative">
          <Map
            defaultCenter={center}
            defaultZoom={13}
            mapId="be440614e5a9953"
            internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
            className="h-full w-full"
            disableDefaultUI={true}
          >
            {donors.map((donor) => (
              <DonorMarker key={donor.uid} donor={donor} />
            ))}
            {requests.map((request) => (
              <RequestMarker key={request.id} request={request} />
            ))}
          </Map>
        </div>
      </APIProvider>
    </MapErrorBoundary>
  );
}

function DonorMarker({ donor }: { donor: UserProfile; key?: string }) {
  const map = useMap();
  const [markerRef, marker] = useAdvancedMarkerRef();
  const [open, setOpen] = useState(false);

  // AdvancedMarker requires the marker library to be loaded. 
  // If the API failed to load (like ApiNotActivatedMapError), google.maps.marker might be undefined.
  const isLibraryAvailable = typeof window !== 'undefined' && (window as any).google?.maps?.marker;

  if (!map || !isLibraryAvailable) return null;

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={{ lat: donor.latitude, lng: donor.longitude }}
        onClick={() => setOpen(true)}
      >
        <div className="bg-white p-1 rounded-full shadow-lg border-2 border-red-500 transform hover:scale-110 transition-transform">
          <Heart className="text-red-500 fill-red-500" size={16} />
        </div>
      </AdvancedMarker>
      {open && (
        <InfoWindow anchor={marker} onCloseClick={() => setOpen(false)}>
          <div className="p-1 min-w-[120px]">
            <p className="font-bold text-gray-900">{donor.full_name}</p>
            <p className="text-sm text-red-600 font-medium">Group: {donor.blood_group}</p>
            <p className="text-xs text-gray-500">{donor.city}</p>
          </div>
        </InfoWindow>
      )}
    </>
  );
}

function RequestMarker({ request }: { request: EmergencyRequest; key?: string }) {
  const map = useMap();
  const [markerRef, marker] = useAdvancedMarkerRef();
  const [open, setOpen] = useState(false);
  const [responding, setResponding] = useState(false);
  const [success, setSuccess] = useState(false);

  const isLibraryAvailable = typeof window !== 'undefined' && (window as any).google?.maps?.marker;

  const handleRespond = async () => {
    if (!auth.currentUser) return;
    
    try {
      setResponding(true);
      const requestRef = doc(db, 'emergency_requests', request.id);
      await updateDoc(requestRef, {
        status: 'accepted',
        accepted_by: auth.currentUser.uid,
        accepted_at: serverTimestamp()
      });
      setSuccess(true);
      setTimeout(() => {
        setOpen(false);
        setSuccess(false);
        setResponding(false);
      }, 2000);
    } catch (err) {
      console.error('Error responding to request from map:', err);
      setResponding(false);
    }
  };

  if (!map || !isLibraryAvailable) return null;

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={{ lat: request.latitude, lng: request.longitude }}
        onClick={() => setOpen(true)}
      >
        <div className={cn(
          "p-1.5 rounded-full shadow-lg border-2 border-white transition-all",
          request.status === 'accepted' ? "bg-slate-400" : "bg-red-600 animate-pulse"
        )}>
          <Activity className="text-white" size={20} />
        </div>
      </AdvancedMarker>
      {open && (
        <InfoWindow anchor={marker} onCloseClick={() => setOpen(false)}>
          <div className="p-2 min-w-[180px] font-sans">
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className={cn(
                "px-2 py-0.5 text-[9px] font-black rounded-lg uppercase tracking-wider",
                request.status === 'accepted' ? "bg-slate-100 text-slate-500" : "bg-red-100 text-red-700"
              )}>
                {request.status === 'accepted' ? 'Help Found' : request.urgency}
              </span>
              <p className="text-[9px] font-bold text-slate-400">Nearby</p>
            </div>
            
            <p className="font-black text-slate-900 text-sm mb-0.5">{request.patient_name}</p>
            <p className="text-xs text-red-600 font-bold mb-3">{request.blood_group} Required</p>
            
            <div className="flex items-center gap-2 text-slate-500 mb-4 bg-slate-50 p-2 rounded-xl border border-slate-100">
              <MapPin size={10} className="shrink-0" />
              <p className="text-[10px] font-bold leading-tight truncate">{request.hospital_name}</p>
            </div>

            {request.status === 'accepted' ? (
              <div className="flex items-center gap-2 text-green-600 font-black text-[10px] uppercase tracking-widest py-1 justify-center">
                <CheckCircle2 size={12} />
                Committed
              </div>
            ) : success ? (
              <div className="bg-green-500 text-white p-2 rounded-xl text-center text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2 animate-bounce">
                <CheckCircle2 size={12} /> Success
              </div>
            ) : (
              <button 
                onClick={handleRespond}
                disabled={responding}
                className="w-full bg-red-600 text-white p-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-red-700 active:scale-95 transition-all shadow-md shadow-red-100 disabled:opacity-50"
              >
                {responding ? (
                  <div className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <Heart size={12} fill="currentColor" />
                )}
                Respond Now
              </button>
            )}
          </div>
        </InfoWindow>
      )}
    </>
  );
}
