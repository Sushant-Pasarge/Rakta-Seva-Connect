import React from 'react';
import { Outlet, useLocation, Link } from 'react-router-dom';
import { Navigation } from './Navigation';
import { useAuth } from '../hooks/useAuth';
import { motion, AnimatePresence } from 'motion/react';
import { AlertCircle } from 'lucide-react';

export function Layout() {
  const { user } = useAuth();
  const location = useLocation();
  const isRequestPage = location.pathname === '/request-blood';

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      <main className="max-w-lg mx-auto min-h-screen relative overflow-x-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
          >
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </main>
      
      <AnimatePresence>
        {user && !isRequestPage && (
          <motion.div
            initial={{ scale: 0, y: 100 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0, y: 100 }}
            className="fixed bottom-24 right-6 z-40"
          >
            <Link
              to="/request-blood"
              className="btn-sos w-18 h-18 flex items-center justify-center active:scale-90 transition-all duration-300"
            >
              <AlertCircle size={36} strokeWidth={2.5} />
            </Link>
          </motion.div>
        )}
      </AnimatePresence>

      {user && <Navigation />}
    </div>
  );
}
