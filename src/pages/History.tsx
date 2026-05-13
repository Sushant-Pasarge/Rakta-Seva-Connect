import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../hooks/useAuth';
import { db } from '../lib/firebase';
import { collection, query, where, orderBy, onSnapshot } from 'firebase/firestore';
import { EmergencyRequest } from '../types';
import { 
  History as HistoryIcon, 
  Droplet, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  ChevronRight,
  TrendingUp,
  Activity
} from 'lucide-react';
import { formatDate, cn } from '../lib/utils';

export default function History() {
  const { profile } = useAuth();
  const [activeTab, setActiveTab] = useState<'my_requests' | 'donations'>('my_requests');
  const [createdRequests, setCreatedRequests] = useState<EmergencyRequest[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!profile) return;

    // Fetch requests created by user
    const q = query(
      collection(db, 'emergency_requests'),
      where('created_by', '==', profile.uid),
      orderBy('created_at', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as EmergencyRequest[];
      setCreatedRequests(docs);
      setLoading(false);
    }, (error) => {
      console.error('Error fetching history:', error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [profile]);

  if (!profile) return null;

  return (
    <div className="min-h-screen bg-slate-50 pb-24">
      {/* Header */}
      <div className="bg-white px-6 pt-12 pb-6 rounded-b-[2.5rem] shadow-sm border-b border-slate-100">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-12 h-12 bg-red-50 rounded-2xl flex items-center justify-center text-red-600">
            <HistoryIcon size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-black text-slate-900 leading-tight">My Activity</h1>
            <p className="text-slate-400 font-bold text-xs uppercase tracking-widest">Tracking your impact</p>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-4 mb-2">
          <div className="bg-slate-50 p-4 rounded-3xl border border-slate-100">
            <div className="flex items-center gap-2 text-slate-400 mb-1">
              <TrendingUp size={12} />
              <p className="text-[10px] font-black uppercase tracking-widest">Created</p>
            </div>
            <p className="text-xl font-black text-slate-900">{createdRequests.length}</p>
          </div>
          <div className="bg-slate-50 p-4 rounded-3xl border border-slate-100">
            <div className="flex items-center gap-2 text-slate-400 mb-1">
              <Droplet size={12} />
              <p className="text-[10px] font-black uppercase tracking-widest">Donated</p>
            </div>
            <p className="text-xl font-black text-red-600">0</p>
          </div>
        </div>
      </div>

      <div className="px-6 mt-8">
        {/* Tabs */}
        <div className="bg-white p-1.5 rounded-2xl flex border border-slate-200 mb-8 overflow-hidden">
          <button 
            onClick={() => setActiveTab('my_requests')}
            className={cn(
              "flex-1 py-3 text-[10px] font-black uppercase tracking-widest transition-all rounded-xl",
              activeTab === 'my_requests' ? "bg-slate-900 text-white shadow-lg" : "text-slate-400 hover:text-slate-600"
            )}
          >
            My Requests
          </button>
          <button 
            onClick={() => setActiveTab('donations')}
            className={cn(
              "flex-1 py-3 text-[10px] font-black uppercase tracking-widest transition-all rounded-xl",
              activeTab === 'donations' ? "bg-slate-900 text-white shadow-lg" : "text-slate-400 hover:text-slate-600"
            )}
          >
            Donations
          </button>
        </div>

        {/* List */}
        <div className="space-y-4">
          {loading ? (
            <div className="py-12 space-y-4">
              {[1,2,3].map(i => (
                <div key={i} className="h-24 bg-white rounded-3xl animate-pulse" />
              ))}
            </div>
          ) : activeTab === 'my_requests' ? (
            createdRequests.length > 0 ? (
              <AnimatePresence mode="popLayout">
                {createdRequests.map((req, idx) => (
                  <motion.div
                    key={req.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    className="m3-card p-5 bg-white flex items-center gap-4 group"
                  >
                    <div className="w-14 h-14 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-400 font-black border border-slate-100 shrink-0 group-hover:bg-red-50 group-hover:text-red-500 transition-all">
                      {req.blood_group}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-sm font-black text-slate-900 truncate mb-0.5">{req.patient_name}</h3>
                      <div className="flex items-center gap-2">
                        <p className="text-[10px] font-bold text-slate-400 uppercase">{formatDate(req.created_at)}</p>
                        <span className="w-1 h-1 bg-slate-200 rounded-full" />
                        <p className={cn(
                          "text-[9px] font-black uppercase tracking-widest",
                          req.status === 'pending' ? "text-orange-500" :
                          req.status === 'accepted' ? "text-blue-500" :
                          "text-green-500"
                        )}>
                          {req.status}
                        </p>
                      </div>
                    </div>
                    <ChevronRight size={16} className="text-slate-300 group-hover:text-slate-500 transition-colors" />
                  </motion.div>
                ))}
              </AnimatePresence>
            ) : (
              <div className="text-center py-20">
                <div className="w-20 h-20 bg-slate-100 rounded-[2.5rem] flex items-center justify-center text-slate-300 mx-auto mb-6 rotate-3">
                  <Activity size={40} />
                </div>
                <h3 className="text-lg font-black text-slate-900 mb-2">No Requests Yet</h3>
                <p className="text-sm font-bold text-slate-400 max-w-xs mx-auto">When you create an emergency request, it will appear here.</p>
              </div>
            )
          ) : (
            <div className="text-center py-20">
              <div className="w-20 h-20 bg-slate-100 rounded-[2.5rem] flex items-center justify-center text-slate-300 mx-auto mb-6 -rotate-3">
                <Droplet size={40} />
              </div>
              <h3 className="text-lg font-black text-slate-900 mb-2">No Donations Yet</h3>
              <p className="text-sm font-bold text-slate-400 max-w-xs mx-auto">Help someone by responding to alerts in the dashboard.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
