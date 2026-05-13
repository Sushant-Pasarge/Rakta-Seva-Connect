import React, { useEffect } from 'react';
import { motion } from 'motion/react';
import { useAuth } from '../hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { Heart, ShieldCheck, Zap } from 'lucide-react';

export default function Login() {
  const { user, profile, loading, signInWithGoogle } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user && !loading) {
      if (profile) {
        navigate('/home');
      } else {
        navigate('/onboarding');
      }
    }
  }, [user, profile, loading, navigate]);

  return (
    <div className="min-h-screen bg-white flex flex-col relative overflow-hidden font-sans">
      {/* Background Decor - More sophisticated */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div 
          animate={{ 
            scale: [1, 1.1, 1],
            opacity: [0.3, 0.4, 0.3],
            x: [0, 20, 0],
            y: [0, -20, 0]
          }}
          transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -top-1/4 -right-1/4 w-[150%] aspect-square bg-red-50 rounded-full blur-[120px]" 
        />
        <motion.div 
          animate={{ 
            scale: [1, 1.2, 1],
            opacity: [0.2, 0.3, 0.2],
            x: [0, -30, 0]
          }}
          transition={{ duration: 20, repeat: Infinity, ease: "easeInOut", delay: 2 }}
          className="absolute -bottom-1/4 -left-1/4 w-[150%] aspect-square bg-red-50/50 rounded-full blur-[100px]" 
        />
      </div>

      <div className="flex-1 flex flex-col px-8 relative z-10">
        {/* Top Section: Branding */}
        <div className="pt-16 pb-12 flex flex-col items-center text-center">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', damping: 12, stiffness: 100 }}
            className="mb-10"
          >
            <div className="relative inline-block">
              <div className="w-24 h-24 bg-red-600 rounded-[2.2rem] flex items-center justify-center shadow-[0_15px_45px_-10px_rgba(220,38,38,0.5)] transform -rotate-6">
                <Heart className="text-white fill-white rotate-6" size={48} />
              </div>
              <motion.div 
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="absolute -top-2 -right-2 w-8 h-8 bg-white rounded-xl shadow-lg flex items-center justify-center text-red-500 border-2 border-red-50"
              >
                <Zap size={16} fill="currentColor" />
              </motion.div>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="space-y-4"
          >
            <div className="space-y-1">
              <p className="text-[10px] font-black text-red-600 uppercase tracking-[0.4em] mb-2">Emergency Connectivity</p>
              <h1 className="text-6xl font-black text-slate-900 tracking-tighter leading-[0.85] uppercase">
                Rakta <br />
                <span className="text-red-600">Seva</span>
              </h1>
            </div>
            <p className="text-slate-500 font-bold max-w-[280px] mx-auto text-lg leading-snug tracking-tight">
              A premium network for life-saving blood donations.
            </p>
          </motion.div>
        </div>

        {/* Stats Section - More balanced */}
        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="grid grid-cols-2 gap-4 w-full max-w-sm mx-auto mb-16"
        >
          <div className="bg-white/70 backdrop-blur-md p-5 rounded-[2rem] border border-slate-100 shadow-sm flex flex-col items-center text-center group hover:border-red-100 transition-colors">
            <div className="w-12 h-12 rounded-2xl bg-red-50 flex items-center justify-center text-red-600 mb-3 group-hover:bg-red-600 group-hover:text-white transition-all transform group-hover:rotate-6">
              <Zap size={24} />
            </div>
            <p className="text-xl font-black text-slate-900 leading-none mb-1">10m</p>
            <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">Response</p>
          </div>
          <div className="bg-white/70 backdrop-blur-md p-5 rounded-[2rem] border border-slate-100 shadow-sm flex flex-col items-center text-center group hover:border-blue-100 transition-colors">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600 mb-3 group-hover:bg-blue-600 group-hover:text-white transition-all transform group-hover:-rotate-6">
              <ShieldCheck size={24} />
            </div>
            <p className="text-xl font-black text-slate-900 leading-none mb-1">500+</p>
            <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">Verified</p>
          </div>
        </motion.div>

        {/* Action Section */}
        <div className="mt-auto pb-12 space-y-8">
          <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={signInWithGoogle}
            disabled={loading}
            className="w-full h-16 bg-slate-900 text-white rounded-[2rem] flex items-center justify-center gap-4 shadow-2xl shadow-slate-200 active:bg-slate-800 transition-all relative overflow-hidden"
          >
            {loading ? (
              <div className="w-6 h-6 border-3 border-white/20 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center">
                  <img 
                    src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" 
                    alt="Google" 
                    className="w-5 h-5"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <span className="font-black text-sm uppercase tracking-[0.2em] pt-0.5">Explore Rakta-Seva</span>
              </>
            )}
          </motion.button>
          
          <div className="space-y-4">
            <div className="flex items-center justify-center gap-2">
              <div className="h-px w-8 bg-slate-100" />
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-[0.3em]">
                Secure • Reliable • Free
              </p>
              <div className="h-px w-8 bg-slate-100" />
            </div>
            <div className="flex justify-center gap-6 text-[10px] text-slate-300 font-black uppercase tracking-widest hover:text-slate-400 transition-colors">
              <span>Privacy</span>
              <span>Terms</span>
              <span>Help</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
