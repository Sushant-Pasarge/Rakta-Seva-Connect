import React, { useState } from 'react';
import { motion } from 'motion/react';
import { useAuth } from '../hooks/useAuth';
import { useEmergencyRequests } from '../hooks/useEmergencyRequests';
import { useNavigate } from 'react-router-dom';
import { BloodGroup, UrgencyLevel } from '../types';
import { ChevronLeft, Info, Hospital, User, AlertTriangle, Zap } from 'lucide-react';
import { cn } from '../lib/utils';

export default function EmergencyRequestPage() {
  const { profile } = useAuth();
  const { createRequest } = useEmergencyRequests(profile);
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    patient_name: '',
    blood_group: '' as BloodGroup,
    hospital_name: '',
    urgency: 'medium' as UrgencyLevel,
  });

  const bloodGroups: BloodGroup[] = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];
  const urgencies: UrgencyLevel[] = ["low", "medium", "high", "critical"];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.blood_group) return;
    
    setLoading(true);
    const submit = async (latitude: number, longitude: number) => {
      try {
        await createRequest({ ...formData, latitude, longitude });
        navigate('/');
      } catch (error) {
        console.error(error);
        setLoading(false);
      }
    };

    if (!navigator.geolocation) {
      submit(0, 0);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => submit(pos.coords.latitude, pos.coords.longitude),
      () => {
        // Location denied — submit with default coords
        submit(0, 0);
      },
      { timeout: 8000 }
    );
  };

  return (
    <div className="bg-slate-50 min-h-screen pb-24 overflow-y-auto h-screen scrollbar-none">
      <div className="p-6 space-y-8">
        <header className="flex items-center gap-4">
          <motion.button 
            whileTap={{ scale: 0.9 }}
            onClick={() => navigate(-1)} 
            className="w-12 h-12 bg-white m3-card flex items-center justify-center text-slate-600 shadow-sm"
          >
            <ChevronLeft size={24} strokeWidth={3} />
          </motion.button>
          <div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight leading-none">Emergency</h1>
            <p className="text-[10px] font-black text-red-600 uppercase tracking-widest mt-1">Broadcast Request</p>
          </div>
        </header>

        <form onSubmit={handleSubmit} className="space-y-10">
          {/* Patient Details */}
          <section className="space-y-6">
            <h2 className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2 pl-1">
              <User size={16} /> Patient Information
            </h2>
            <div className="space-y-6">
              <div className="space-y-3">
                <label className="text-[11px] font-black text-slate-500 ml-1 uppercase tracking-wider">Full Name</label>
                <div className="relative">
                  <input
                    required
                    type="text"
                    value={formData.patient_name}
                    onChange={e => setFormData({ ...formData, patient_name: e.target.value })}
                    placeholder="Enter patient name"
                    className="w-full bg-white border border-slate-100 rounded-2xl py-5 px-6 font-bold text-slate-900 outline-none focus:ring-4 focus:ring-red-100 focus:border-red-600 transition-all placeholder:text-slate-300"
                  />
                </div>
              </div>
              <div className="space-y-3">
                <label className="text-[11px] font-black text-slate-500 ml-1 uppercase tracking-wider">Required Group</label>
                <div className="grid grid-cols-4 gap-3">
                  {bloodGroups.map(group => (
                    <motion.button
                      key={group}
                      whileTap={{ scale: 0.95 }}
                      type="button"
                      onClick={() => setFormData({ ...formData, blood_group: group })}
                      className={cn(
                        "py-4 rounded-2xl font-black text-sm transition-all border relative overflow-hidden",
                        formData.blood_group === group
                          ? "bg-red-600 text-white border-red-600 shadow-xl shadow-red-200"
                          : "bg-white text-slate-400 border-slate-100 hover:border-red-200 hover:text-slate-600"
                      )}
                    >
                      {group}
                    </motion.button>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Hospital Details */}
          <section className="space-y-6">
            <h2 className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2 pl-1">
              <Hospital size={16} /> Hospital Details
            </h2>
            <div className="space-y-3">
              <label className="text-[11px] font-black text-slate-500 ml-1 uppercase tracking-wider">Medical Facility</label>
              <input
                required
                type="text"
                value={formData.hospital_name}
                onChange={e => setFormData({ ...formData, hospital_name: e.target.value })}
                placeholder="Hospital name & city"
                className="w-full bg-white border border-slate-100 rounded-2xl py-5 px-6 font-bold text-slate-900 outline-none focus:ring-4 focus:ring-red-100 focus:border-red-600 transition-all placeholder:text-slate-300"
              />
            </div>
          </section>

          {/* Urgency Level */}
          <section className="space-y-6">
            <h2 className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2 pl-1">
              <AlertTriangle size={16} /> Urgency Level
            </h2>
            <div className="flex bg-white p-1.5 rounded-3xl border border-slate-100 shadow-sm">
              {urgencies.map(level => (
                <button
                  key={level}
                  type="button"
                  onClick={() => setFormData({ ...formData, urgency: level })}
                  className={cn(
                    "flex-1 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all",
                    formData.urgency === level
                      ? cn(
                          "bg-slate-900 text-white shadow-lg",
                          level === 'critical' ? "bg-red-600" :
                          level === 'high' ? "bg-orange-600" :
                          "bg-blue-600"
                        )
                      : "text-slate-300 hover:text-slate-500"
                  )}
                >
                  {level}
                </button>
              ))}
            </div>
          </section>

          <footer className="pt-6 space-y-6">
            <motion.button
              whileTap={{ scale: 0.95 }}
              type="submit"
              disabled={loading || !formData.blood_group}
              className="m3-btn-primary w-full py-6 text-xl rounded-[2.5rem] shadow-2xl shadow-red-200"
            >
              {loading ? (
                <div className="w-8 h-8 border-4 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <Zap size={24} fill="currentColor" />
                  <span>BroadcastSOS</span>
                </>
              )}
            </motion.button>
            
            <div className="m3-card p-5 bg-red-50/50 border-red-100 flex items-start gap-4">
              <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center shrink-0 border border-red-200">
                <Info size={18} className="text-red-600" strokeWidth={3} />
              </div>
              <p className="text-[11px] text-red-700 font-bold leading-relaxed">
                Emergency alerts will be instantly pushed to all verified {formData.blood_group || "applicable"} donors within a 15km radius. Do not misuse this service.
              </p>
            </div>
          </footer>
        </form>
      </div>
    </div>
  );
}
