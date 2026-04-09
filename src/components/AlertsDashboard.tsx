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
    <div className="max-w-4xl mx-auto p-4">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
            <Bell className="w-8 h-8 text-red-600" />
            Outbreak Alerts
          </h2>
          <p className="text-gray-500 mt-1">Real-time monitoring of health trends across districts.</p>
        </div>
        <div className="bg-red-100 text-red-700 px-4 py-2 rounded-full font-bold text-sm flex items-center gap-2">
          <div className="w-2 h-2 bg-red-600 rounded-full animate-pulse" />
          Live Monitoring
        </div>
      </div>

      <div className="space-y-4">
        <AnimatePresence mode="popLayout">
          {alerts.length === 0 ? (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="bg-white rounded-2xl p-12 text-center border border-gray-100 shadow-sm"
            >
              <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
                <AlertCircle className="w-8 h-8 text-gray-300" />
              </div>
              <h3 className="text-xl font-bold text-gray-900">No Active Alerts</h3>
              <p className="text-gray-500 mt-2">Everything looks clear in your monitored regions.</p>
            </motion.div>
          ) : (
            alerts.map((alert, index) => (
              <motion.div
                key={alert.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="bg-white rounded-2xl p-6 border-l-8 border-l-red-600 shadow-lg border-y border-r border-gray-100 hover:shadow-xl transition-shadow"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="bg-red-100 text-red-700 text-xs font-bold px-2 py-1 rounded uppercase tracking-wider">
                        Outbreak Warning
                      </span>
                      <span className="text-gray-400 text-sm flex items-center gap-1">
                        <Calendar className="w-4 h-4" />
                        {alert.timestamp?.toDate().toLocaleDateString()}
                      </span>
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mb-2">{alert.message}</h3>
                    <div className="flex items-center gap-4 text-gray-600">
                      <span className="flex items-center gap-1 font-medium">
                        <MapPin className="w-4 h-4 text-red-500" />
                        {alert.location}
                      </span>
                      <span className="bg-gray-100 px-3 py-1 rounded-full text-sm font-bold">
                        {alert.caseCount} Cases Detected
                      </span>
                    </div>
                  </div>
                  <button className="bg-gray-900 text-white px-6 py-2 rounded-xl font-bold hover:bg-gray-800 transition-colors shrink-0">
                    View Details
                  </button>
                </div>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>

      <div className="mt-12 bg-blue-50 rounded-2xl p-8 border border-blue-100">
        <h3 className="text-xl font-bold text-blue-900 mb-4">How it works</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-2">
            <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold">1</div>
            <p className="text-blue-800 font-medium">CHVs record symptoms in the field.</p>
          </div>
          <div className="space-y-2">
            <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold">2</div>
            <p className="text-blue-800 font-medium">AI identifies patterns and locations.</p>
          </div>
          <div className="space-y-2">
            <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold">3</div>
            <p className="text-blue-800 font-medium">Alerts trigger when 5+ cases appear in 7 days.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
