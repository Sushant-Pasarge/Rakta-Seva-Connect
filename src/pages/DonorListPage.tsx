import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useDonors } from '../hooks/useDonors';
import { useAuth } from '../hooks/useAuth';
import { BloodGroup } from '../types';
import { Search, Filter, Phone, MapPin, Heart, MessageCircle } from 'lucide-react';
import { calculateDistance, cn } from '../lib/utils';

export function DonorListPage() {
  const { profile } = useAuth();
  const [filterGroup, setFilterGroup] = useState<BloodGroup | 'All'>('All');
  const { donors, loading } = useDonors(filterGroup === 'All' ? undefined : filterGroup);

  const bloodGroups: (BloodGroup | 'All')[] = ["All", "A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

  const filteredDonors = donors
    .filter(d => d.uid !== profile?.uid)
    // Deduplicate by phone number
    .filter((donor, index, self) => 
      index === self.findIndex((t) => t.phone === donor.phone)
    )
    .sort((a, b) => {
      const distA = calculateDistance(profile?.latitude || 0, profile?.longitude || 0, a.latitude, a.longitude);
      const distB = calculateDistance(profile?.latitude || 0, profile?.longitude || 0, b.latitude, b.longitude);
      return distA - distB;
    });

  return (
    <div className="p-6 space-y-8 pb-24 h-screen overflow-y-auto scrollbar-none">
      <header className="space-y-6">
        <div className="space-y-1">
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Find Heroes</h1>
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Nearby Donors</p>
        </div>
        
        {/* Horizontal Blood Group Filter */}
        <div className="flex gap-3 overflow-x-auto pb-4 scrollbar-none -mx-6 px-6">
          {bloodGroups.map(group => (
            <motion.button
              key={group}
              whileTap={{ scale: 0.9 }}
              onClick={() => setFilterGroup(group)}
              className={cn(
                "px-6 py-3 rounded-2xl text-xs font-black border transition-all whitespace-nowrap uppercase tracking-widest",
                filterGroup === group
                  ? "bg-red-600 text-white border-red-600 shadow-xl shadow-red-200"
                  : "bg-white text-slate-500 border-slate-100 hover:border-red-200"
              )}
            >
              {group}
            </motion.button>
          ))}
        </div>
      </header>

      <section className="space-y-5">
        {loading ? (
          <div className="space-y-5">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="h-28 bg-slate-100 animate-pulse rounded-[2rem]" />
            ))}
          </div>
        ) : filteredDonors.length === 0 ? (
          <div className="py-24 text-center space-y-6 m3-card border-dashed">
            <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto text-slate-200">
              <Search size={40} />
            </div>
            <p className="text-slate-400 font-black text-sm uppercase tracking-widest">No donors found nearby.</p>
          </div>
        ) : (
          <AnimatePresence mode="popLayout">
            {filteredDonors.map((donor, idx) => {
              const distance = calculateDistance(
                profile?.latitude || 0,
                profile?.longitude || 0,
                donor.latitude,
                donor.longitude
              );

              return (
                <motion.div
                  key={donor.uid}
                  layout
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ delay: idx * 0.05 }}
                  className="m3-card p-5 flex items-center gap-5 hover:border-red-100 group transition-all"
                >
                  <div className="relative shrink-0">
                    <div className="w-16 h-16 rounded-[1.25rem] overflow-hidden bg-slate-100 border border-slate-50 group-hover:scale-105 transition-transform">
                      <img 
                        src={donor.profile_image || `https://api.dicebear.com/7.x/avataaars/svg?seed=${donor.uid}`} 
                        alt={donor.full_name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="absolute -bottom-2 -right-2 w-10 h-10 bg-red-600 rounded-2xl border-4 border-white flex items-center justify-center text-[10px] font-black text-white shadow-xl">
                      {donor.blood_group}
                    </div>
                  </div>

                  <div className="flex-1 space-y-1.5 min-w-0">
                    <h3 className="font-black text-slate-900 truncate leading-none text-lg tracking-tight">{donor.full_name}</h3>
                    <div className="flex items-center gap-3 text-[10px] font-black uppercase tracking-widest text-slate-400">
                      <span className="flex items-center gap-1"><MapPin size={12} className="text-red-400" /> {distance.toFixed(1)} km</span>
                      <span className={cn(
                        "flex items-center gap-1",
                        donor.available ? "text-green-600" : "text-slate-300"
                      )}>
                        <Heart size={12} fill={donor.available ? "currentColor" : "none"} /> {donor.available ? 'Ready' : 'Away'}
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-400 font-bold truncate opacity-80">{donor.city || 'Location Hidden'}</p>
                  </div>

                  <div className="flex gap-2 shrink-0">
                    <motion.button 
                      whileTap={{ scale: 0.9 }}
                      onClick={() => {
                        const cleanPhone = donor.phone?.replace(/\D/g, '');
                        if (cleanPhone) {
                          window.open(`https://wa.me/${cleanPhone}?text=Hello ${donor.full_name}, I found your contact on the Blood Donation App. There is an emergency requirement for ${donor.blood_group}. Are you available to help?`, '_blank');
                        }
                      }}
                      className="w-12 h-12 rounded-2xl bg-white border border-slate-100 text-slate-400 flex items-center justify-center hover:bg-green-50 hover:text-green-600 hover:border-green-100 transition-all shadow-sm active:shadow-inner"
                      title="WhatsApp Donor"
                    >
                      <MessageCircle size={20} strokeWidth={2.5} />
                    </motion.button>

                    <motion.button 
                      whileTap={{ scale: 0.9 }}
                      onClick={() => donor.phone && (window.location.href = `tel:${donor.phone}`)}
                      className="w-12 h-12 rounded-2xl bg-white border border-slate-100 text-slate-400 flex items-center justify-center hover:bg-red-50 hover:text-red-600 hover:border-red-100 transition-all shadow-sm active:shadow-inner"
                      title="Call Donor"
                    >
                      <Phone size={20} strokeWidth={2.5} />
                    </motion.button>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        )}
      </section>
    </div>
  );
}
