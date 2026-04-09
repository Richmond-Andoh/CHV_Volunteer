import React, { useState } from 'react';
import { Activity, AlertTriangle, CheckCircle2, Loader2, Send, ChevronRight } from 'lucide-react';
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
    <div className="max-w-3xl mx-auto">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card rounded-[2.5rem] overflow-hidden"
      >
        <div className="bg-gradient-to-br from-ai-primary/20 to-ai-secondary/20 p-8 border-b border-white/10">
          <h2 className="text-3xl font-black flex items-center gap-3 ai-gradient-text">
            <Activity className="w-8 h-8 text-ai-primary" />
            Symptom Diagnosis
          </h2>
          <p className="text-slate-400 mt-2 font-medium">Input patient details for AI-assisted screening.</p>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <label className="block text-sm font-bold text-slate-300 mb-3 uppercase tracking-wider">Patient Age</label>
              <input
                type="number"
                value={age}
                onChange={(e) => setAge(e.target.value)}
                className="w-full px-5 py-4 rounded-2xl glass-input text-white placeholder:text-slate-600"
                placeholder="e.g. 5"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-300 mb-3 uppercase tracking-wider">Location / District</label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full px-5 py-4 rounded-2xl glass-input text-white placeholder:text-slate-600"
                placeholder="e.g. Accra Central"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-300 mb-3 uppercase tracking-wider">Symptoms</label>
            <textarea
              value={symptoms}
              onChange={(e) => setSymptoms(e.target.value)}
              className="w-full px-5 py-4 rounded-2xl glass-input text-white placeholder:text-slate-600 min-h-[150px] resize-none"
              placeholder="Describe symptoms (e.g. fever, cough, vomiting...)"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="ai-button w-full text-lg py-5"
          >
            {loading ? (
              <>
                <Loader2 className="w-6 h-6 animate-spin mr-2" />
                Analyzing Symptoms...
              </>
            ) : (
              <>
                <Send className="w-6 h-6 mr-2" />
                Get AI Diagnosis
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
              className="border-t border-white/10 bg-white/5 p-8"
            >
              <div className={`p-6 rounded-3xl border mb-6 flex items-start gap-4 ${getUrgencyColor(result.urgency)}`}>
                <div className="p-3 bg-white/10 rounded-2xl">
                  <AlertTriangle className="w-8 h-8 shrink-0" />
                </div>
                <div>
                  <h3 className="font-black text-2xl mb-1">Likely Disease: {result.disease}</h3>
                  <p className="font-bold opacity-80 uppercase tracking-widest text-sm">Urgency: {result.urgency}</p>
                </div>
              </div>

              <div className="glass-card p-6 rounded-3xl border-white/5">
                <h4 className="font-black text-slate-100 mb-3 flex items-center gap-2 text-lg">
                  <CheckCircle2 className="w-6 h-6 text-emerald-400" />
                  AI Recommendations
                </h4>
                <p className="text-slate-400 leading-relaxed font-medium">{result.recommendation}</p>
              </div>

              <button
                onClick={() => setResult(null)}
                className="mt-8 text-ai-primary font-bold hover:text-ai-accent transition-colors flex items-center gap-2"
              >
                Start New Diagnosis
                <ChevronRight className="w-4 h-4" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
