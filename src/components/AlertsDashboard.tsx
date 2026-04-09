import { useEffect, useState } from 'react';
import { collection, query, orderBy, limit, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';
import { Alert as AlertType } from '../types';
import { Bell, MapPin, Calendar, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function AlertsDashboard() {
  const [alerts, setAlerts] = useState<AlertType[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(
      collection(db, 'alerts'),
      orderBy('timestamp', 'desc'),
      limit(20)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const alertsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as AlertType[];
      setAlerts(alertsData);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-12 gap-6">
        <div>
          <h2 className="text-4xl font-black flex items-center gap-3 ai-gradient-text tracking-tight">
            <Bell className="w-10 h-10 text-ai-primary" />
            Outbreak Alerts
          </h2>
          <p className="text-slate-400 mt-2 font-medium text-lg">Real-time monitoring of health trends across districts.</p>
        </div>
        <div className="bg-red-500/10 text-red-400 px-6 py-3 rounded-2xl font-black text-sm flex items-center gap-3 border border-red-500/20 shadow-lg shadow-red-500/5">
          <div className="w-2.5 h-2.5 bg-red-500 rounded-full animate-pulse shadow-[0_0_10px_rgba(239,68,68,0.8)]" />
          LIVE MONITORING
        </div>
      </div>

      <div className="space-y-6">
        <AnimatePresence mode="popLayout">
          {alerts.length === 0 ? (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="glass-card rounded-[2.5rem] p-16 text-center"
            >
              <div className="w-20 h-20 bg-white/5 rounded-3xl flex items-center justify-center mx-auto mb-6">
                <AlertCircle className="w-10 h-10 text-slate-600" />
              </div>
              <h3 className="text-2xl font-black text-slate-100">No Active Alerts</h3>
              <p className="text-slate-500 mt-3 font-medium text-lg">Everything looks clear in your monitored regions.</p>
            </motion.div>
          ) : (
            alerts.map((alert, index) => (
              <motion.div
                key={alert.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="glass-card rounded-[2rem] p-8 border-l-[12px] border-l-red-500 hover:bg-white/10 transition-all duration-300 group"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-8">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-4">
                      <span className="bg-red-500/20 text-red-400 text-xs font-black px-3 py-1.5 rounded-lg uppercase tracking-widest border border-red-500/20">
                        Outbreak Warning
                      </span>
                      <span className="text-slate-500 text-sm font-bold flex items-center gap-2">
                        <Calendar className="w-4 h-4" />
                        {alert.timestamp?.toDate().toLocaleDateString()}
                      </span>
                    </div>
                    <h3 className="text-2xl font-black text-slate-100 mb-4 group-hover:text-white transition-colors">{alert.message}</h3>
                    <div className="flex flex-wrap items-center gap-6 text-slate-400">
                      <span className="flex items-center gap-2 font-bold text-slate-300">
                        <MapPin className="w-5 h-5 text-red-500" />
                        {alert.location}
                      </span>
                      <span className="bg-white/5 px-4 py-1.5 rounded-xl text-sm font-black text-slate-300 border border-white/5">
                        {alert.caseCount} Cases Detected
                      </span>
                    </div>
                  </div>
                  <button className="ai-button !py-3 !px-8 text-sm whitespace-nowrap">
                    View Details
                  </button>
                </div>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>

      <div className="mt-16 glass-card rounded-[2.5rem] p-10 border-ai-primary/10">
        <h3 className="text-2xl font-black text-ai-primary mb-8 tracking-tight">Intelligent Outbreak Logic</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          <div className="space-y-4">
            <div className="w-12 h-12 bg-ai-primary/20 text-ai-primary rounded-2xl flex items-center justify-center font-black text-xl border border-ai-primary/20">1</div>
            <h4 className="font-bold text-slate-100">Field Recording</h4>
            <p className="text-slate-500 font-medium leading-relaxed">CHVs record symptoms in real-time across the region.</p>
          </div>
          <div className="space-y-4">
            <div className="w-12 h-12 bg-ai-secondary/20 text-ai-secondary rounded-2xl flex items-center justify-center font-black text-xl border border-ai-secondary/20">2</div>
            <h4 className="font-bold text-slate-100">Pattern Recognition</h4>
            <p className="text-slate-500 font-medium leading-relaxed">AI identifies clusters of similar diagnoses in specific locations.</p>
          </div>
          <div className="space-y-4">
            <div className="w-12 h-12 bg-ai-accent/20 text-ai-accent rounded-2xl flex items-center justify-center font-black text-xl border border-ai-accent/20">3</div>
            <h4 className="font-bold text-slate-100">Automated Alerts</h4>
            <p className="text-slate-500 font-medium leading-relaxed">Alerts trigger instantly when 5+ cases appear within 7 days.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
