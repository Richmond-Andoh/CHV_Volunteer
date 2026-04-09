/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { auth, signIn, signOut } from './firebase';
import { onAuthStateChanged, User } from 'firebase/auth';
import { 
  Stethoscope, 
  Camera, 
  LayoutDashboard, 
  LogOut, 
  HeartPulse,
  User as UserIcon,
  ChevronRight,
  Database
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import SymptomForm from './components/SymptomForm';
import ImageUpload from './components/ImageUpload';
import AlertsDashboard from './components/AlertsDashboard';
import { collection, addDoc, serverTimestamp, getDocs, query, limit } from 'firebase/firestore';
import { db } from './firebase';

type Tab = 'diagnose' | 'scan' | 'alerts';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState<Tab>('diagnose');
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [seeding, setSeeding] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setIsAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  const seedDemoData = async () => {
    setSeeding(true);
    try {
      const casesRef = collection(db, 'cases');
      const existing = await getDocs(query(casesRef, limit(1)));
      
      if (!existing.empty) {
        alert('Demo data already exists.');
        return;
      }

      const mockCases = [
        { age: 4, location: 'Accra', diagnosis: 'Malaria', urgency: 'CRITICAL', type: 'SYMPTOM', timestamp: serverTimestamp() },
        { age: 2, location: 'Accra', diagnosis: 'Malaria', urgency: 'CRITICAL', type: 'SYMPTOM', timestamp: serverTimestamp() },
        { age: 5, location: 'Accra', diagnosis: 'Malaria', urgency: 'MEDIUM', type: 'SYMPTOM', timestamp: serverTimestamp() },
        { age: 3, location: 'Accra', diagnosis: 'Malaria', urgency: 'CRITICAL', type: 'SYMPTOM', timestamp: serverTimestamp() },
        { age: 6, location: 'Accra', diagnosis: 'Malaria', urgency: 'CRITICAL', type: 'SYMPTOM', timestamp: serverTimestamp() },
      ];

      for (const c of mockCases) {
        await addDoc(casesRef, c);
      }

      await addDoc(collection(db, 'alerts'), {
        disease: 'Malaria',
        location: 'Accra',
        message: '⚠️ Possible Malaria Outbreak in Accra District. 5 cases detected in the last 7 days.',
        timestamp: serverTimestamp(),
        caseCount: 5
      });

      alert('Demo data seeded successfully! Go to Alerts Dashboard.');
    } catch (error) {
      console.error('Seeding failed:', error);
    } finally {
      setSeeding(false);
    }
  };

  if (!isAuthReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950">
        <motion.div 
          animate={{ rotate: 360, scale: [1, 1.2, 1] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          className="relative"
        >
          <div className="absolute inset-0 blur-2xl bg-ai-primary/30 rounded-full" />
          <HeartPulse className="w-16 h-16 text-ai-primary relative z-10" />
        </motion.div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 relative overflow-hidden">
        {/* Background Glows */}
        <div className="absolute top-1/4 -left-20 w-96 h-96 bg-ai-primary/20 blur-[120px] rounded-full" />
        <div className="absolute bottom-1/4 -right-20 w-96 h-96 bg-ai-secondary/20 blur-[120px] rounded-full" />
        
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md w-full text-center z-10"
        >
          <div className="w-24 h-24 bg-gradient-to-br from-ai-primary to-ai-secondary rounded-[2rem] flex items-center justify-center mx-auto mb-8 shadow-2xl shadow-ai-primary/40 relative">
            <div className="absolute inset-0 bg-white/20 rounded-[2rem] blur-sm" />
            <HeartPulse className="w-12 h-12 text-white relative z-10" />
          </div>
          <h1 className="text-5xl font-black mb-4 tracking-tight ai-gradient-text">CHV-AI</h1>
          <p className="text-xl text-slate-400 mb-12 font-medium">Rural Smart Health Assistant for Community Volunteers.</p>
          
          <button
            onClick={signIn}
            className="ai-button w-full text-lg"
          >
            <UserIcon className="w-6 h-6 mr-2" />
            Sign in with Google
          </button>
          
          <p className="mt-8 text-sm text-slate-500 font-medium">
            Secure access for authorized health workers only.
          </p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-24 md:pb-0 md:pl-24">
      {/* Sidebar / Desktop Nav */}
      <nav className="hidden md:flex fixed left-0 top-0 bottom-0 w-24 bg-slate-900/50 backdrop-blur-2xl border-r border-white/10 flex-col items-center py-10 gap-10 z-50">
        <div className="w-14 h-14 bg-gradient-to-br from-ai-primary to-ai-secondary rounded-2xl flex items-center justify-center text-white mb-6 shadow-lg shadow-ai-primary/20">
          <HeartPulse className="w-8 h-8" />
        </div>
        
        <NavIcon 
          icon={<Stethoscope className="w-7 h-7" />} 
          active={activeTab === 'diagnose'} 
          onClick={() => setActiveTab('diagnose')} 
          label="Diagnose"
        />
        <NavIcon 
          icon={<Camera className="w-7 h-7" />} 
          active={activeTab === 'scan'} 
          onClick={() => setActiveTab('scan')} 
          label="Scan"
        />
        <NavIcon 
          icon={<LayoutDashboard className="w-7 h-7" />} 
          active={activeTab === 'alerts'} 
          onClick={() => setActiveTab('alerts')} 
          label="Alerts"
        />
        
        <div className="mt-auto flex flex-col gap-6">
          <button 
            onClick={seedDemoData}
            disabled={seeding}
            className="p-4 rounded-2xl text-slate-500 hover:text-ai-primary hover:bg-white/5 transition-all"
            title="Seed Demo Data"
          >
            <Database className={`w-7 h-7 ${seeding ? 'animate-pulse' : ''}`} />
          </button>
          <button 
            onClick={signOut}
            className="p-4 rounded-2xl text-slate-500 hover:text-red-400 hover:bg-red-400/10 transition-all"
          >
            <LogOut className="w-7 h-7" />
          </button>
        </div>
      </nav>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-slate-900/80 backdrop-blur-2xl border-t border-white/10 flex justify-around items-center h-20 px-4 z-50">
        <MobileNavItem 
          icon={<Stethoscope className="w-6 h-6" />} 
          active={activeTab === 'diagnose'} 
          onClick={() => setActiveTab('diagnose')} 
        />
        <MobileNavItem 
          icon={<Camera className="w-6 h-6" />} 
          active={activeTab === 'scan'} 
          onClick={() => setActiveTab('scan')} 
        />
        <MobileNavItem 
          icon={<LayoutDashboard className="w-6 h-6" />} 
          active={activeTab === 'alerts'} 
          onClick={() => setActiveTab('alerts')} 
        />
        <button onClick={signOut} className="p-3 text-slate-500">
          <LogOut className="w-6 h-6" />
        </button>
      </nav>

      {/* Header */}
      <header className="bg-slate-950/50 backdrop-blur-md border-b border-white/10 px-8 py-6 flex items-center justify-between sticky top-0 z-40">
        <div className="flex items-center gap-4">
          <div className="md:hidden w-10 h-10 bg-ai-primary rounded-xl flex items-center justify-center text-white">
            <HeartPulse className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-bold ai-gradient-text tracking-tight">
            {activeTab === 'diagnose' ? 'Symptom Diagnosis' : 
             activeTab === 'scan' ? 'Malnutrition Scan' : 'Alerts Dashboard'}
          </h1>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-bold text-slate-100">{user.displayName}</p>
            <p className="text-xs text-slate-500 font-medium">CHV Volunteer</p>
          </div>
          <div className="relative">
            <div className="absolute inset-0 bg-ai-primary/20 blur-md rounded-full" />
            <img 
              src={user.photoURL || `https://ui-avatars.com/api/?name=${user.displayName}`} 
              alt="Profile" 
              className="w-12 h-12 rounded-full border-2 border-white/10 relative z-10"
            />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="p-6 md:p-12 max-w-7xl mx-auto">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
          >
            {activeTab === 'diagnose' && <SymptomForm />}
            {activeTab === 'scan' && <ImageUpload />}
            {activeTab === 'alerts' && <AlertsDashboard />}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}

function NavIcon({ icon, active, onClick, label }: { icon: React.ReactNode, active: boolean, onClick: () => void, label: string }) {
  return (
    <button 
      onClick={onClick}
      className={`relative group p-4 rounded-2xl transition-all duration-300 ${
        active 
          ? 'bg-ai-primary text-white shadow-xl shadow-ai-primary/30 scale-110' 
          : 'text-slate-500 hover:bg-white/5 hover:text-slate-300'
      }`}
    >
      {icon}
      <span className="absolute left-full ml-6 px-3 py-1.5 bg-slate-900 text-white text-xs font-bold rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none border border-white/10 shadow-xl">
        {label}
      </span>
      {active && (
        <motion.div 
          layoutId="nav-glow"
          className="absolute inset-0 bg-ai-primary/20 blur-xl rounded-2xl -z-10"
        />
      )}
    </button>
  );
}

function MobileNavItem({ icon, active, onClick }: { icon: React.ReactNode, active: boolean, onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className={`p-4 rounded-2xl transition-all relative ${
        active ? 'text-ai-primary' : 'text-slate-500'
      }`}
    >
      <div className={`transition-transform duration-300 ${active ? 'scale-125' : ''}`}>
        {icon}
      </div>
      {active && (
        <motion.div 
          layoutId="mobile-nav-dot"
          className="w-1.5 h-1.5 bg-ai-primary rounded-full mx-auto mt-2 shadow-[0_0_8px_rgba(59,130,246,0.8)]" 
        />
      )}
    </button>
  );
}
