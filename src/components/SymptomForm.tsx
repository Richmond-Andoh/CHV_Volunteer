import React, { useState } from 'react';
import { Activity, AlertTriangle, CheckCircle2, Loader2, Send } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { diagnoseSymptoms } from '../services/geminiService';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';
import { checkAndTriggerOutbreak } from '../services/outbreakService';
import { Urgency } from '../types';

export default function SymptomForm() {
  const [age, setAge] = useState('');
  const [symptoms, setSymptoms] = useState('');
  const [location, setLocation] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!age || !symptoms || !location) return;

    setLoading(true);
    try {
      const diagnosis = await diagnoseSymptoms(Number(age), symptoms);
      
      const caseData = {
        age: Number(age),
        symptoms,
        location,
        diagnosis: diagnosis.disease,
        urgency: diagnosis.urgency as Urgency,
        recommendation: diagnosis.recommendation,
        timestamp: serverTimestamp(),
        type: 'SYMPTOM' as const
      };

      // Save to Firestore
      await addDoc(collection(db, 'cases'), caseData);
      
      // Check for outbreak
      await checkAndTriggerOutbreak(caseData as any);

      setResult(diagnosis);
    } catch (error) {
      console.error('Diagnosis failed:', error);
      alert('Failed to get diagnosis. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case 'CRITICAL': return 'text-red-600 bg-red-50 border-red-200';
      case 'MEDIUM': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      default: return 'text-green-600 bg-green-50 border-green-200';
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden"
      >
        <div className="bg-blue-600 p-6 text-white">
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Activity className="w-6 h-6" />
            Symptom Diagnosis
          </h2>
          <p className="text-blue-100 mt-1">Input patient details for AI-assisted screening.</p>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Patient Age</label>
              <input
                type="number"
                value={age}
                onChange={(e) => setAge(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                placeholder="e.g. 5"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Location / District</label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                placeholder="e.g. Accra Central"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Symptoms</label>
            <textarea
              value={symptoms}
              onChange={(e) => setSymptoms(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all min-h-[120px]"
              placeholder="Describe symptoms (e.g. fever, cough, vomiting...)"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-blue-200"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Analyzing Symptoms...
              </>
            ) : (
              <>
                <Send className="w-5 h-5" />
                Get Diagnosis
              </>
            )}
          </button>
        </form>

        <AnimatePresence>
          {result && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="border-t border-gray-100 bg-gray-50 p-6"
            >
              <div className={`p-4 rounded-xl border mb-4 flex items-start gap-3 ${getUrgencyColor(result.urgency)}`}>
                <AlertTriangle className="w-6 h-6 shrink-0" />
                <div>
                  <h3 className="font-bold text-lg">Likely Disease: {result.disease}</h3>
                  <p className="font-medium">Urgency: {result.urgency}</p>
                </div>
              </div>

              <div className="bg-white p-4 rounded-xl border border-gray-200">
                <h4 className="font-bold text-gray-900 mb-2 flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-green-500" />
                  Recommendations
                </h4>
                <p className="text-gray-600 leading-relaxed">{result.recommendation}</p>
              </div>

              <button
                onClick={() => setResult(null)}
                className="mt-6 text-blue-600 font-semibold hover:underline"
              >
                Start New Diagnosis
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
