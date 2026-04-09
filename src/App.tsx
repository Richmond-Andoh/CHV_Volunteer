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

      // Trigger alert manually for demo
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
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
        >
          <HeartPulse className="w-12 h-12 text-blue-600" />
        </motion.div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center p-6">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-md w-full text-center"
        >
          <div className="w-24 h-24 bg-blue-600 rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-2xl shadow-blue-200">
            <HeartPulse className="w-12 h-12 text-white" />
          </div>
          <h1 className="text-4xl font-black text-gray-900 mb-4 tracking-tight">CHV-AI</h1>
          <p className="text-xl text-gray-600 mb-12">Rural Smart Health Assistant for Community Volunteers.</p>
          
          <button
            onClick={signIn}
            className="w-full bg-gray-900 text-white font-bold py-5 rounded-2xl flex items-center justify-center gap-3 hover:bg-gray-800 transition-all shadow-xl"
          >
            <UserIcon className="w-6 h-6" />
            Sign in with Google
          </button>
          
          <p className="mt-8 text-sm text-gray-400">
            Secure access for authorized health workers only.
          </p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-24 md:pb-0 md:pl-20">
      {/* Sidebar / Desktop Nav */}
      <nav className="hidden md:flex fixed left-0 top-0 bottom-0 w-20 bg-white border-r border-gray-200 flex-col items-center py-8 gap-8 z-50">
        <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center text-white mb-4">
          <HeartPulse className="w-8 h-8" />
        </div>
        
        <NavIcon 
          icon={<Stethoscope />} 
          active={activeTab === 'diagnose'} 
          onClick={() => setActiveTab('diagnose')} 
          label="Diagnose"
        />
        <NavIcon 
          icon={<Camera />} 
          active={activeTab === 'scan'} 
          onClick={() => setActiveTab('scan')} 
          label="Scan"
        />
        <NavIcon 
          icon={<LayoutDashboard />} 
          active={activeTab === 'alerts'} 
          onClick={() => setActiveTab('alerts')} 
          label="Alerts"
        />
        
        <div className="mt-auto flex flex-col gap-4">
          <button 
            onClick={seedDemoData}
            disabled={seeding}
            className="p-3 rounded-xl text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-all"
            title="Seed Demo Data"
          >
            <Database className={`w-6 h-6 ${seeding ? 'animate-pulse' : ''}`} />
          </button>
          <button 
            onClick={signOut}
            className="p-3 rounded-xl text-gray-400 hover:text-red-600 hover:bg-red-50 transition-all"
          >
            <LogOut className="w-6 h-6" />
          </button>
        </div>
      </nav>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 flex justify-around items-center h-20 px-4 z-50">
        <MobileNavItem 
          icon={<Stethoscope />} 
          active={activeTab === 'diagnose'} 
          onClick={() => setActiveTab('diagnose')} 
        />
        <MobileNavItem 
          icon={<Camera />} 
          active={activeTab === 'scan'} 
          onClick={() => setActiveTab('scan')} 
        />
        <MobileNavItem 
          icon={<LayoutDashboard />} 
          active={activeTab === 'alerts'} 
          onClick={() => setActiveTab('alerts')} 
        />
        <button onClick={signOut} className="p-3 text-gray-400">
          <LogOut className="w-6 h-6" />
        </button>
      </nav>

      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between sticky top-0 z-40">
        <div className="flex items-center gap-3">
          <div className="md:hidden w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center text-white">
            <HeartPulse className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-bold text-gray-900">
            {activeTab === 'diagnose' ? 'Symptom Diagnosis' : 
             activeTab === 'scan' ? 'Malnutrition Scan' : 'Alerts Dashboard'}
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-bold text-gray-900">{user.displayName}</p>
            <p className="text-xs text-gray-500">CHV Volunteer</p>
          </div>
          <img 
            src={user.photoURL || `https://ui-avatars.com/api/?name=${user.displayName}`} 
            alt="Profile" 
            className="w-10 h-10 rounded-full border-2 border-white shadow-sm"
          />
        </div>
      </header>

      {/* Main Content */}
      <main className="p-4 md:p-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.2 }}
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
      className={`relative group p-3 rounded-xl transition-all ${
        active ? 'bg-blue-600 text-white shadow-lg shadow-blue-200' : 'text-gray-400 hover:bg-gray-50 hover:text-gray-600'
      }`}
    >
      {icon}
      <span className="absolute left-full ml-4 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
        {label}
      </span>
    </button>
  );
}

function MobileNavItem({ icon, active, onClick }: { icon: React.ReactNode, active: boolean, onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className={`p-3 rounded-xl transition-all ${
        active ? 'text-blue-600' : 'text-gray-400'
      }`}
    >
      <div className={active ? 'scale-110' : ''}>
        {icon}
      </div>
      {active && <div className="w-1 h-1 bg-blue-600 rounded-full mx-auto mt-1" />}
    </button>
  );
}
