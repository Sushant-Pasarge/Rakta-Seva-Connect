import React, { useState } from 'react';
import { motion } from 'motion/react';
import { useAuth } from '../hooks/useAuth';
import { db } from '../lib/firebase';
import { doc, updateDoc } from 'firebase/firestore';
import { 
  User, 
  MapPin, 
  Droplet, 
  Phone, 
  LogOut, 
  Calendar, 
  ShieldCheck, 
  Activity,
  ChevronRight,
  Camera
} from 'lucide-react';
import { cn } from '../lib/utils';

export default function Profile() {
  const { profile, logout } = useAuth();
  const [updating, setUpdating] = useState(false);

  if (!profile) return null;

  const toggleAvailability = async () => {
    try {
      setUpdating(true);
      const userRef = doc(db, 'users', profile.uid);
      await updateDoc(userRef, {
        available: !profile.available
      });
    } catch (error) {
      console.error('Error updating availability:', error);
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-24">
      {/* Header Profile Section */}
      <div className="bg-white px-6 pt-12 pb-8 rounded-b-[3rem] shadow-sm border-b border-slate-100">
        <div className="flex flex-col items-center">
          <div className="relative mb-6">
            <div className="w-28 h-28 rounded-[2.5rem] bg-red-50 border-4 border-white shadow-xl overflow-hidden flex items-center justify-center">
              {profile.profile_image ? (
                <img src={profile.profile_image} alt={profile.full_name} className="w-full h-full object-cover" />
              ) : (
                <User size={48} className="text-red-500" />
              )}
            </div>
            <button className="absolute bottom-0 right-0 w-10 h-10 bg-slate-900 rounded-2xl flex items-center justify-center text-white border-4 border-white shadow-lg active:scale-95 transition-transform">
              <Camera size={18} />
            </button>
          </div>
          
          <h1 className="text-2xl font-black text-slate-900 mb-1">{profile.full_name}</h1>
          <p className="text-slate-400 font-bold text-sm uppercase tracking-widest">{profile.city || 'Location not set'}</p>
          
          <div className="flex gap-4 mt-8 w-full">
            <div className="flex-1 bg-slate-50 p-4 rounded-3xl border border-slate-100 text-center">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Blood Group</p>
              <p className="text-xl font-black text-red-600">{profile.blood_group}</p>
            </div>
            <div className="flex-1 bg-slate-50 p-4 rounded-3xl border border-slate-100 text-center">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Requests</p>
              <p className="text-xl font-black text-slate-900">0</p>
            </div>
          </div>
        </div>
      </div>

      <div className="px-6 mt-8 space-y-6">
        {/* Availability Toggle */}
        <section className="bg-white p-6 rounded-[2rem] shadow-sm border border-slate-100">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className={cn(
                "w-12 h-12 rounded-2xl flex items-center justify-center transition-colors",
                profile.available ? "bg-green-100 text-green-600" : "bg-slate-100 text-slate-400"
              )}>
                <ShieldCheck size={24} />
              </div>
              <div>
                <p className="text-sm font-black text-slate-900">Donor Status</p>
                <p className="text-xs font-bold text-slate-400">
                  {profile.available ? 'You are visible to hospitals' : 'You are currently offline'}
                </p>
              </div>
            </div>
            
            <button 
              onClick={toggleAvailability}
              disabled={updating}
              className={cn(
                "w-14 h-8 rounded-full relative transition-colors duration-300",
                profile.available ? "bg-green-500" : "bg-slate-200"
              )}
            >
              <motion.div 
                animate={{ x: profile.available ? 24 : 4 }}
                className="w-6 h-6 bg-white rounded-full absolute top-1 shadow-sm"
              />
            </button>
          </div>
        </section>

        {/* Info List */}
        <section className="space-y-3">
          <h2 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] px-2 mb-4">Account Details</h2>
          
          <div className="bg-white rounded-[2rem] overflow-hidden border border-slate-100 shadow-sm">
            <div className="p-5 flex items-center justify-between border-b border-slate-50 hover:bg-slate-50 transition-colors cursor-pointer">
              <div className="flex items-center gap-4 text-slate-900">
                <Phone size={20} className="text-slate-400" />
                <p className="text-sm font-bold">{profile.phone}</p>
              </div>
              <ChevronRight size={16} className="text-slate-300" />
            </div>

            <div className="p-5 flex items-center justify-between border-b border-slate-50 hover:bg-slate-50 transition-colors cursor-pointer">
              <div className="flex items-center gap-4 text-slate-900">
                <MapPin size={20} className="text-slate-400" />
                <p className="text-sm font-bold">{profile.city}</p>
              </div>
              <ChevronRight size={16} className="text-slate-300" />
            </div>

            <div className="p-5 flex items-center justify-between border-b border-slate-50 hover:bg-slate-50 transition-colors cursor-pointer">
              <div className="flex items-center gap-4 text-slate-900">
                <Calendar size={20} className="text-slate-400" />
                <p className="text-sm font-bold">Member since May 2024</p>
              </div>
              <ChevronRight size={16} className="text-slate-300" />
            </div>
          </div>
        </section>

        {/* Actions */}
        <button 
          onClick={logout}
          className="w-full m3-btn-secondary bg-white text-red-600 border border-red-50 px-6 py-5 rounded-[2rem] hover:bg-red-50 hover:border-red-100 transition-all flex items-center justify-center gap-3 font-black text-sm uppercase tracking-widest shadow-sm active:scale-[0.98]"
        >
          <LogOut size={20} />
          Sign Out
        </button>
      </div>
    </div>
  );
}
