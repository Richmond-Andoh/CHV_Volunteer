import React, { useState, useRef } from 'react';
import { Camera, Loader2, ShieldAlert, Upload, CheckCircle, MapPin } from 'lucide-react';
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
    <div className="max-w-2xl mx-auto p-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden"
      >
        <div className="bg-emerald-600 p-6 text-white">
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Camera className="w-6 h-6" />
            Malnutrition Scan
          </h2>
          <p className="text-emerald-100 mt-1">Upload a photo for AI-powered malnutrition detection.</p>
        </div>

        <div className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Child's Age</label>
              <input
                type="number"
                value={age}
                onChange={(e) => setAge(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-emerald-500 outline-none"
                placeholder="e.g. 3"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Location</label>
              <div className="relative">
                <MapPin className="absolute left-3 top-3.5 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-emerald-500 outline-none"
                  placeholder="e.g. Kumasi"
                />
              </div>
            </div>
          </div>

          <div 
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-2xl p-8 flex flex-col items-center justify-center cursor-pointer transition-all ${
              image ? 'border-emerald-500 bg-emerald-50' : 'border-gray-300 hover:border-emerald-400 hover:bg-gray-50'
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
              <div className="relative w-full aspect-video rounded-lg overflow-hidden shadow-md">
                <img src={image} alt="Preview" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-black/20 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                  <p className="text-white font-bold">Change Image</p>
                </div>
              </div>
            ) : (
              <>
                <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mb-4">
                  <Upload className="w-8 h-8 text-emerald-600" />
                </div>
                <p className="text-gray-600 font-medium">Tap to upload or take a photo</p>
                <p className="text-gray-400 text-sm mt-1">Supports JPG, PNG</p>
              </>
            )}
          </div>

          <button
            onClick={handleSubmit}
            disabled={loading || !image || !age || !location}
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-emerald-200"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Analyzing Image...
              </>
            ) : (
              <>
                <ShieldAlert className="w-5 h-5" />
                Start AI Analysis
              </>
            )}
          </button>

          <AnimatePresence>
            {result && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                className="bg-gray-50 rounded-xl p-6 border border-gray-200"
              >
                <div className={`p-4 rounded-xl border mb-4 flex items-center justify-between ${getRiskColor(result.riskLevel)}`}>
                  <div className="flex items-center gap-3">
                    <ShieldAlert className="w-6 h-6" />
                    <div>
                      <h3 className="font-bold">Risk Level: {result.riskLevel}</h3>
                      <p className="text-sm opacity-90">Confidence: {result.confidence}%</p>
                    </div>
                  </div>
                  {result.riskLevel === 'LOW' && <CheckCircle className="w-6 h-6 text-green-600" />}
                </div>
                
                <div className="bg-white p-4 rounded-xl border border-gray-200">
                  <h4 className="font-bold text-gray-900 mb-2">AI Findings</h4>
                  <p className="text-gray-600 leading-relaxed">{result.explanation}</p>
                </div>

                <button
                  onClick={() => {
                    setResult(null);
                    setImage(null);
                  }}
                  className="mt-6 text-emerald-600 font-semibold hover:underline"
                >
                  New Scan
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}
