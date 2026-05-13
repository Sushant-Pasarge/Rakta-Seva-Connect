import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { useAuth } from '../hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { doc, setDoc } from 'firebase/firestore';
import { db, serverTimestamp } from '../lib/firebase';
import { BloodGroup } from '../types';
import { ChevronRight, Phone, MapPin, User as UserIcon } from 'lucide-react';
import { handleFirestoreError, OperationType } from '../lib/utils';

export default function Onboarding() {
  const { user, profile, loading, refreshProfile } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!loading && profile) {
      navigate('/');
    }
  }, [loading, profile, navigate]);
  const [formData, setFormData] = useState({
    full_name: user?.displayName || '',
    phone: '',
    blood_group: '' as BloodGroup,
    city: '',
    available: true
  });

  const bloodGroups: BloodGroup[] = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

  const handleNext = () => {
    if (step < 3) setStep(step + 1);
    else handleSubmit();
  };

  const handleSubmit = async () => {
    if (!user || isSubmitting) return;
    setIsSubmitting(true);
    
    // Get current location
    navigator.geolocation.getCurrentPosition(async (pos) => {
      const { latitude, longitude } = pos.coords;
      const path = `users/${user.uid}`;
      try {
        await setDoc(doc(db, 'users', user.uid), {
          ...formData,
          uid: user.uid,
          latitude,
          longitude,
          profile_image: user.photoURL || '',
          created_at: serverTimestamp()
        });
        await refreshProfile();
        navigate('/');
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, path);
        setIsSubmitting(false);
      }
    }, async () => {
      // Fallback for location
      const path = `users/${user.uid}`;
      try {
        await setDoc(doc(db, 'users', user.uid), {
          ...formData,
          uid: user.uid,
          latitude: 0,
          longitude: 0,
          profile_image: user.photoURL || '',
          created_at: serverTimestamp()
        });
        await refreshProfile();
        navigate('/');
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, path);
        setIsSubmitting(false);
      }
    });
  };

  return (
    <div className="min-h-screen bg-white flex flex-col p-8 pb-12">
      <div className="flex-1 space-y-12 mt-12">
        <div className="space-y-4">
          <div className="flex gap-2">
            {[1, 2, 3].map(i => (
              <div key={i} className={`h-1 flex-1 rounded-full ${i <= step ? 'bg-red-600' : 'bg-gray-100'}`} />
            ))}
          </div>
          <h1 className="text-3xl font-black text-gray-900 tracking-tight">
            Complete your <span className="text-red-600">Profile</span>
          </h1>
        </div>

        {step === 1 && (
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-widest text-gray-400">Full Name</label>
              <div className="relative">
                <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                <input
                  type="text"
                  value={formData.full_name}
                  onChange={e => setFormData({ ...formData, full_name: e.target.value })}
                  placeholder="Enter your name"
                  className="w-full bg-gray-50 border border-gray-100 rounded-2xl py-4 pl-12 pr-4 font-medium focus:ring-2 focus:ring-red-100 focus:border-red-600 transition-all outline-none"
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-widest text-gray-400">Phone Number</label>
              <div className="relative">
                <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={e => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="+1 (555) 000-0000"
                  className="w-full bg-gray-50 border border-gray-100 rounded-2xl py-4 pl-12 pr-4 font-medium focus:ring-2 focus:ring-red-100 focus:border-red-600 transition-all outline-none"
                />
              </div>
            </div>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
            <p className="text-sm text-gray-500 font-medium">Select your blood type. This is crucial for matching you with patients.</p>
            <div className="grid grid-cols-4 gap-3">
              {bloodGroups.map(group => (
                <button
                  key={group}
                  onClick={() => setFormData({ ...formData, blood_group: group })}
                  className={`aspect-square rounded-2xl flex items-center justify-center font-bold text-lg transition-all ${
                    formData.blood_group === group 
                    ? "bg-red-600 text-white shadow-lg shadow-red-200 scale-105" 
                    : "bg-gray-50 text-gray-900 border border-gray-100 hover:border-red-200"
                  }`}
                >
                  {group}
                </button>
              ))}
            </div>
          </motion.div>
        )}

        {step === 3 && (
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
             <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-widest text-gray-400">Your City</label>
              <div className="relative">
                <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                <input
                  type="text"
                  value={formData.city}
                  onChange={e => setFormData({ ...formData, city: e.target.value })}
                  placeholder="e.g. New York, NY"
                  className="w-full bg-gray-50 border border-gray-100 rounded-2xl py-4 pl-12 pr-4 font-medium focus:ring-2 focus:ring-red-100 focus:border-red-600 transition-all outline-none"
                />
              </div>
            </div>
            <p className="text-xs text-gray-400">Wait! We'll ask for location permission next. This helps nearby hospitals find you quickly.</p>
          </motion.div>
        )}
      </div>

      <motion.button
        whileTap={{ scale: 0.95 }}
        onClick={handleNext}
        disabled={step === 2 && !formData.blood_group}
        className="w-full bg-red-600 text-white rounded-3xl py-5 font-bold shadow-xl shadow-red-200 flex items-center justify-center gap-3 active:bg-red-700 transition-all disabled:opacity-50"
      >
        {step === 3 ? "Complete Setup" : "Continue"}
        <ChevronRight size={20} />
      </motion.button>
    </div>
  );
}
