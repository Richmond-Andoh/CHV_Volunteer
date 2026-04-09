import React, { useState, useRef } from 'react';
import { Camera, Loader2, ShieldAlert, Upload, CheckCircle, MapPin, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { detectMalnutrition } from '../services/geminiService';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';
import { RiskLevel } from '../types';

export default function ImageUpload() {
  const [image, setImage] = useState<string | null>(null);
  const [age, setAge] = useState('');
  const [location, setLocation] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async () => {
    if (!image || !age || !location) return;

    setLoading(true);
    try {
      const base64Image = image.split(',')[1];
      const analysis = await detectMalnutrition(base64Image);
      
      const caseData = {
        age: Number(age),
        location,
        diagnosis: `Malnutrition Risk: ${analysis.riskLevel}`,
        urgency: analysis.riskLevel === 'HIGH' ? 'CRITICAL' : analysis.riskLevel === 'MEDIUM' ? 'MEDIUM' : 'LOW',
        recommendation: analysis.explanation,
        malnutritionRisk: analysis.riskLevel as RiskLevel,
        confidence: analysis.confidence,
        timestamp: serverTimestamp(),
        type: 'MALNUTRITION' as const
      };

      await addDoc(collection(db, 'cases'), caseData);
      setResult(analysis);
    } catch (error) {
      console.error('Analysis failed:', error);
      alert('Failed to analyze image. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'HIGH': return 'text-red-600 bg-red-50 border-red-200';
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
        <div className="bg-gradient-to-br from-emerald-500/20 to-ai-primary/20 p-8 border-b border-white/10">
          <h2 className="text-3xl font-black flex items-center gap-3 text-emerald-400">
            <Camera className="w-8 h-8" />
            Malnutrition Scan
          </h2>
          <p className="text-slate-400 mt-2 font-medium">Upload a photo for AI-powered malnutrition detection.</p>
        </div>

        <div className="p-8 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <label className="block text-sm font-bold text-slate-300 mb-3 uppercase tracking-wider">Child's Age</label>
              <input
                type="number"
                value={age}
                onChange={(e) => setAge(e.target.value)}
                className="w-full px-5 py-4 rounded-2xl glass-input text-white placeholder:text-slate-600"
                placeholder="e.g. 3"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-300 mb-3 uppercase tracking-wider">Location</label>
              <div className="relative">
                <MapPin className="absolute left-4 top-4.5 w-5 h-5 text-slate-500" />
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full pl-12 pr-5 py-4 rounded-2xl glass-input text-white placeholder:text-slate-600"
                  placeholder="e.g. Kumasi"
                />
              </div>
            </div>
          </div>

          <div 
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-[2rem] p-10 flex flex-col items-center justify-center cursor-pointer transition-all duration-300 ${
              image ? 'border-emerald-500 bg-emerald-500/5' : 'border-white/10 hover:border-emerald-500/50 hover:bg-white/5'
            }`}
          >
            <input
              type="file"
              accept="image/*"
              className="hidden"
              ref={fileInputRef}
              onChange={handleImageChange}
            />
            {image ? (
              <div className="relative w-full aspect-video rounded-2xl overflow-hidden shadow-2xl">
                <img src={image} alt="Preview" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                  <p className="text-white font-black text-lg">Change Image</p>
                </div>
              </div>
            ) : (
              <>
                <div className="w-20 h-20 bg-emerald-500/10 rounded-3xl flex items-center justify-center mb-4 shadow-inner">
                  <Upload className="w-10 h-10 text-emerald-500" />
                </div>
                <p className="text-slate-200 font-black text-xl">Tap to upload or take a photo</p>
                <p className="text-slate-500 font-medium mt-2">Supports JPG, PNG</p>
              </>
            )}
          </div>

          <button
            onClick={handleSubmit}
            disabled={loading || !image || !age || !location}
            className="ai-button w-full text-lg py-5 !from-emerald-600 !to-emerald-400 shadow-emerald-500/20"
          >
            {loading ? (
              <>
                <Loader2 className="w-6 h-6 animate-spin mr-2" />
                Analyzing Image...
              </>
            ) : (
              <>
                <ShieldAlert className="w-6 h-6 mr-2" />
                Start AI Analysis
              </>
            )}
          </button>

          <AnimatePresence>
            {result && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                className="bg-white/5 rounded-3xl p-8 border border-white/10"
              >
                <div className={`p-6 rounded-2xl border mb-6 flex items-center justify-between ${getRiskColor(result.riskLevel)}`}>
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-white/10 rounded-xl">
                      <ShieldAlert className="w-8 h-8" />
                    </div>
                    <div>
                      <h3 className="font-black text-xl">Risk Level: {result.riskLevel}</h3>
                      <p className="text-sm font-bold opacity-80 uppercase tracking-widest">Confidence: {result.confidence}%</p>
                    </div>
                  </div>
                  {result.riskLevel === 'LOW' && <CheckCircle className="w-8 h-8 text-emerald-400" />}
                </div>
                
                <div className="glass-card p-6 rounded-2xl border-white/5">
                  <h4 className="font-black text-slate-100 mb-3 text-lg">AI Findings</h4>
                  <p className="text-slate-400 leading-relaxed font-medium">{result.explanation}</p>
                </div>

                <button
                  onClick={() => {
                    setResult(null);
                    setImage(null);
                  }}
                  className="mt-8 text-emerald-400 font-bold hover:text-emerald-300 transition-colors flex items-center gap-2"
                >
                  New Scan
                  <ChevronRight className="w-4 h-4" />
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}
