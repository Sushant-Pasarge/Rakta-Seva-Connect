import React from 'react';
import { motion } from 'motion/react';
import { NavLink } from 'react-router-dom';
import { Home, Heart, Map, User, History } from 'lucide-react';
import { cn } from '../lib/utils';

export function Navigation() {
  const navItems = [
    { to: '/home', icon: Home, label: 'Home' },
    { to: '/donors', icon: Heart, label: 'Donors' },
    { to: '/map', icon: Map, label: 'Map' },
    { to: '/history', icon: History, label: 'History' },
    { to: '/profile', icon: User, label: 'Profile' },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white/80 backdrop-blur-lg border-t border-slate-100 px-4 py-3 pb-safe-area-inset-bottom z-50">
      <div className="flex justify-around items-center max-w-lg mx-auto relative">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              cn(
                "relative flex flex-col items-center gap-1.5 px-3 py-1 group",
                isActive ? "text-slate-900" : "text-slate-400"
              )
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <motion.div
                    layoutId="nav-pill"
                    className="absolute inset-x-0 top-0 bottom-6 bg-red-100 rounded-full -z-10"
                    transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                  />
                )}
                <Icon 
                  size={24} 
                  className={cn(
                    "transition-transform duration-300",
                    isActive ? "scale-110 text-red-600" : "group-active:scale-90"
                  )} 
                />
                <span className={cn(
                  "text-[10px] font-bold tracking-tight transition-colors duration-300",
                  isActive ? "text-slate-900" : "text-slate-400 group-hover:text-slate-600"
                )}>
                  {label}
                </span>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
