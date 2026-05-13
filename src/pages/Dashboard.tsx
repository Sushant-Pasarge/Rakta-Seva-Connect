import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../hooks/useAuth';
import { useEmergencyRequests } from '../hooks/useEmergencyRequests';
import { AlertCircle, Plus, Search, Map as MapIcon, ChevronRight, Share2, X, Phone, MapPin, CheckCircle2, Heart, Droplet } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatDate, cn } from '../lib/utils';
import { seedDonors } from '../lib/seed';
import { db } from '../lib/firebase';
import { doc, updateDoc, serverTimestamp } from 'firebase/firestore';

export default function Dashboard() {
  const { profile } = useAuth();
  const { nearbyRequests: RawNearbyRequests, loading } = useEmergencyRequests(profile);
  const [seeding, setSeeding] = React.useState(false);
  const [selectedRequest, setSelectedRequest] = React.useState<any>(null);
  const [responding, setResponding] = React.useState(false);

  // Deduplicate requests
  const nearbyRequests = React.useMemo(() => {
    return RawNearbyRequests.filter((req, index, self) => 
      index === self.findIndex((t) => (
        t.patient_name === req.patient_name && t.hospital_name === req.hospital_name
      ))
    );
  }, [RawNearbyRequests]);

  const handleShare = async (req: any, e: React.MouseEvent) => {
    e.stopPropagation();
    const text = `🚨 URGENT BLOOD NEEDED! 🚨\n\nPatient: ${req.patient_name}\nBlood Group: ${req.blood_group}\nHospital: ${req.hospital_name}\nUrgency: ${req.urgency.toUpperCase()}\n\nPlease help or share this alert. Download the Blood App to respond.`;
    
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Blood Emergency Alert',
          text: text,
          url: window.location.origin
        });
      } catch (err) {
        console.error('Error sharing:', err);
      }
    } else {
      await navigator.clipboard.writeText(text);
      alert('Alert details copied to clipboard! You can now paste and share on WhatsApp/Social Media.');
    }
  };

  const handleRespond = async () => {
    if (!selectedRequest || !profile) return;
    
    try {
      setResponding(true);
      const requestRef = doc(db, 'emergency_requests', selectedRequest.id);
      await updateDoc(requestRef, {
        status: 'accepted',
        accepted_by: profile.uid,
        accepted_at: serverTimestamp()
      });
      // Close modal after successful response
      setTimeout(() => {
        setSelectedRequest(null);
        setResponding(false);
      }, 1500);
    } catch (err) {
      console.error('Error responding to request:', err);
      setResponding(false);
    }
  };

  const handleSeed = async () => {
    setSeeding(true);
    await seedDonors();
    setSeeding(false);
    alert('Sample donors and emergency requests in Bengaluru have been added successfully!');
  };

  return (
    <div className="p-6 space-y-8 pb-24 h-screen overflow-y-auto scrollbar-none">
      {/* Header */}
      <header className="flex justify-between items-center bg-slate-50 relative z-10">
        <div className="space-y-1">
          <p className="text-slate-500 text-xs font-bold uppercase tracking-widest">Rakta-Seva Connect</p>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
            Hello, <span className="text-red-600">{profile?.full_name?.split(' ')[0] || 'Donor'}</span>
          </h1>
        </div>
        <motion.div 
          whileHover={{ scale: 1.05 }}
          className="w-14 h-14 rounded-2xl bg-white m3-card-elevated flex items-center justify-center border-b-4 border-red-600"
        >
          <span className="text-red-600 font-black text-xl">{profile?.blood_group || '!'}</span>
        </motion.div>
      </header>

      {/* Emergency Request Banner */}
      <AnimatePresence>
        {nearbyRequests.length > 0 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="bg-red-600 rounded-[2.5rem] p-6 text-white shadow-2xl shadow-red-200 relative overflow-hidden group"
          >
            <div className="relative z-10 space-y-4">
              <div className="flex items-center gap-2">
                <AlertCircle size={18} className="text-red-100" />
                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-red-100">Immediate Action Required</span>
              </div>
              <h2 className="text-2xl font-black leading-tight italic">
                {nearbyRequests.length} Lives Need <br /> Your Help Nearby
              </h2>
              <Link 
                to="/map" 
                className="inline-flex items-center gap-2 bg-white text-red-600 px-6 py-3 rounded-2xl text-sm font-black shadow-lg active:scale-95 transition-all"
              >
                Respond Now <ChevronRight size={18} />
              </Link>
            </div>
            <motion.div
              animate={{ rotate: [0, 360] }}
              transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
              className="absolute -right-12 -bottom-12 text-red-500 opacity-20"
            >
              <AlertCircle size={200} />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Quick Actions */}
      <section className="space-y-5">
        <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] pl-1">Services</h3>
        <div className="grid grid-cols-2 gap-4">
          <Link
            to="/request-blood"
            className="group m3-card p-6 flex flex-col gap-6 hover:border-red-200 hover:bg-red-50/30 transition-all"
          >
            <div className="w-14 h-14 rounded-2xl bg-red-100 flex items-center justify-center text-red-600 group-hover:scale-110 transition-transform">
              <Plus size={32} strokeWidth={3} />
            </div>
            <div>
              <p className="font-extrabold text-slate-900 text-lg">Request</p>
              <p className="text-xs text-slate-500 font-medium leading-relaxed">Urgent blood requirement</p>
            </div>
          </Link>
          <Link
            to="/donors"
            className="group m3-card p-6 flex flex-col gap-6 hover:border-blue-200 hover:bg-blue-50/30 transition-all"
          >
            <div className="w-14 h-14 rounded-2xl bg-blue-100 flex items-center justify-center text-blue-600 group-hover:scale-110 transition-transform">
              <Search size={32} strokeWidth={3} />
            </div>
            <div>
              <p className="font-extrabold text-slate-900 text-lg">Find Donor</p>
              <p className="text-xs text-slate-500 font-medium leading-relaxed">Search nearby heroes</p>
            </div>
          </Link>
        </div>
      </section>

      {/* Impact Section */}
      <section className="m3-card-elevated p-8 space-y-6 bg-gradient-to-br from-white to-slate-50">
        <div className="flex justify-between items-center">
          <h3 className="font-black text-slate-900 text-lg tracking-tight">Your Impact</h3>
          <div className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-[10px] font-black uppercase">Verified Hero</div>
        </div>
        <div className="grid grid-cols-3 gap-6">
          <div className="space-y-1">
            <p className="text-3xl font-black text-slate-900">04</p>
            <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest leading-none">Lives <br />Saved</p>
          </div>
          <div className="space-y-1">
            <p className="text-3xl font-black text-slate-900">12</p>
            <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest leading-none">Total <br />Points</p>
          </div>
          <div className="space-y-1">
            <p className="text-3xl font-black text-slate-900">01</p>
            <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest leading-none">Recent <br />Acts</p>
          </div>
        </div>
        <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: '40%' }}
            className="h-full bg-red-600"
          />
        </div>
        <p className="text-[10px] text-slate-400 font-bold text-center italic">Level 2: Compassionate Giver</p>
      </section>

      {/* Feed */}
      <section className="space-y-5">
        <div className="flex justify-between items-end px-1">
          <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em]">Nearby Requests</h3>
          <Link to="/map" className="text-xs font-black text-red-600 flex items-center gap-1 group">
            Open Map <MapIcon size={14} className="group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
        <div className="space-y-4">
          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-28 bg-slate-100 rounded-3xl animate-pulse" />
              ))}
            </div>
          ) : nearbyRequests.length === 0 ? (
            <div className="text-center py-16 m3-card border-dashed">
              <div className="inline-flex w-16 h-16 rounded-full bg-slate-50 items-center justify-center text-slate-300 mb-4">
                <AlertCircle size={32} />
              </div>
              <p className="text-slate-400 text-sm font-bold">Everything is peaceful right now.</p>
            </div>
          ) : (
            nearbyRequests.map((req, idx) => (
              <motion.div
                key={req.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
                onClick={() => setSelectedRequest(req)}
                className={cn(
                  "m3-card p-5 flex items-center gap-5 cursor-pointer hover:border-red-200 group active:scale-[0.98] transition-all",
                  req.status === 'accepted' && "opacity-60 grayscale-[0.5]"
                )}
              >
                <div className={cn(
                  "w-16 h-16 rounded-2xl flex items-center justify-center font-black text-lg group-hover:bg-red-600 group-hover:text-white transition-colors border shrink-0",
                  req.status === 'accepted' ? "bg-slate-100 text-slate-400 border-slate-200" : "bg-red-50 text-red-600 border-red-100"
                )}>
                  {req.blood_group}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <p className="font-black text-slate-900 truncate text-lg tracking-tight">{req.patient_name}</p>
                    {req.urgency === 'critical' && req.status !== 'accepted' && (
                      <span className="w-2 h-2 rounded-full bg-red-600 animate-ping" />
                    )}
                  </div>
                  <p className="text-xs text-slate-500 font-bold truncate">{req.hospital_name}</p>
                  <p className="text-[10px] text-slate-400 font-medium mt-1 uppercase tracking-wider">
                    {req.status === 'accepted' ? '✓ Help Found' : (req.city || 'Nearby')}
                  </p>
                </div>
                <div className="text-right shrink-0 space-y-2 flex flex-col items-end">
                  <div className="flex gap-2">
                    <motion.button
                      whileTap={{ scale: 0.9 }}
                      onClick={(e) => handleShare(req, e)}
                      className="w-10 h-10 rounded-xl bg-slate-50 text-slate-400 flex items-center justify-center hover:bg-slate-100 hover:text-slate-600 transition-all border border-slate-100"
                    >
                      <Share2 size={16} />
                    </motion.button>
                    <div className={cn(
                      "px-3 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-widest h-fit",
                      req.status === 'accepted' ? "bg-slate-100 text-slate-400" :
                      req.urgency === 'critical' ? "bg-red-600 text-white" :
                      req.urgency === 'high' ? "bg-orange-600 text-white" :
                      "bg-blue-600 text-white"
                    )}>
                      {req.status === 'accepted' ? 'Solved' : req.urgency}
                    </div>
                  </div>
                  <p className="text-[10px] text-slate-400 font-black">{formatDate(req.created_at)}</p>
                </div>
              </motion.div>
            ))
          )}
        </div>
      </section>

      {/* Demo Utilities */}
      <section className="pt-8 pb-12 border-t border-slate-100 opacity-50 hover:opacity-100 transition-opacity">
        <button
          onClick={handleSeed}
          disabled={seeding}
          className="w-full py-4 rounded-2xl border-2 border-dashed border-slate-200 text-slate-400 font-bold text-xs uppercase tracking-widest flex items-center justify-center gap-2 hover:border-red-200 hover:text-red-600 transition-all"
        >
          {seeding ? (
            <div className="w-4 h-4 border-2 border-red-600/20 border-t-red-600 rounded-full animate-spin" />
          ) : (
            <>
              <Plus size={16} />
              Add Sample Donors for Demo
            </>
          )}
        </button>
      </section>

      {/* Request Details Modal */}
      <AnimatePresence>
        {selectedRequest && (
          <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center px-0 sm:px-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedRequest(null)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="relative bg-white w-full max-w-lg rounded-t-[3rem] sm:rounded-[3rem] shadow-2xl p-8 overflow-hidden"
            >
              <div className="flex justify-between items-start mb-8">
                <div className="w-16 h-16 rounded-[1.5rem] bg-red-50 flex items-center justify-center text-red-600 text-2xl font-black border border-red-100">
                  {selectedRequest.blood_group}
                </div>
                <button 
                  onClick={() => setSelectedRequest(null)}
                  className="w-10 h-10 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-400 hover:text-slate-900 transition-colors"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="space-y-6">
                <div>
                  <h3 className="text-2xl font-black text-slate-900 mb-1">{selectedRequest.patient_name}</h3>
                  <p className="text-slate-400 font-bold text-sm uppercase tracking-widest">Urgent Requirement</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-slate-50 p-4 rounded-3xl border border-slate-100">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 flex items-center gap-1">
                      <MapPin size={10} /> Hospital
                    </p>
                    <p className="text-sm font-bold text-slate-900 leading-tight">{selectedRequest.hospital_name}</p>
                  </div>
                  <div className="bg-slate-50 p-4 rounded-3xl border border-slate-100">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 flex items-center gap-1">
                      <Droplet size={10} /> Units Needed
                    </p>
                    <p className="text-sm font-bold text-slate-900">{selectedRequest.units_needed || 1} Units</p>
                  </div>
                </div>

                <div className="bg-red-50/50 p-6 rounded-[2rem] border border-red-100">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-red-100 rounded-2xl flex items-center justify-center text-red-600 shrink-0">
                      <Heart size={24} />
                    </div>
                    <p className="text-sm font-bold text-slate-700 leading-relaxed">
                      This is a <span className="text-red-600 font-black uppercase">{selectedRequest.urgency}</span> request. Your timely contribution can save this patient's life.
                    </p>
                  </div>
                </div>

                {selectedRequest.status === 'accepted' ? (
                  <div className="p-6 bg-green-50 rounded-[2rem] border border-green-100 text-center space-y-2">
                    <div className="w-12 h-12 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-2">
                      <CheckCircle2 size={24} />
                    </div>
                    <p className="text-sm font-black text-green-800">Assistance Committed</p>
                    <p className="text-xs text-green-600 font-bold tracking-tight">Someone is already helping with this request.</p>
                  </div>
                ) : (
                  <button 
                    onClick={handleRespond}
                    disabled={responding}
                    className="w-full m3-btn-primary py-5 rounded-[2rem] flex items-center justify-center gap-3 shadow-xl shadow-red-100 relative overflow-hidden group"
                  >
                    <AnimatePresence mode="wait">
                      {responding ? (
                        <motion.div 
                          key="loading"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          className="flex items-center gap-2"
                        >
                          <div className="w-5 h-5 border-3 border-white/30 border-t-white rounded-full animate-spin" />
                          <span className="font-black text-sm uppercase tracking-widest">Responding...</span>
                        </motion.div>
                      ) : (
                        <motion.div 
                          key="button"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          className="flex items-center gap-3"
                        >
                          <Heart size={18} fill="currentColor" />
                          <span className="font-black text-sm uppercase tracking-widest">Yes, I'll Help</span>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </button>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
