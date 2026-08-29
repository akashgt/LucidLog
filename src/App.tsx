/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Navbar, ActiveNavTab } from './components/Navbar';
import { LandingPage } from './components/LandingPage';
import { Dashboard } from './components/Dashboard';
import { ThreatModelModal } from './components/ThreatModelModal';
import { ConstitutionModal } from './components/ConstitutionModal';
import { AlertCircle, X } from 'lucide-react';
import { GeminiModelId } from './types/journal';

const AppContent: React.FC = () => {
  const { user, error, clearError, loading } = useAuth();
  const [isThreatModalOpen, setIsThreatModalOpen] = useState(false);
  const [isConstitutionOpen, setIsConstitutionOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<ActiveNavTab>('workbench');
  const [selectedModel, setSelectedModel] = useState<GeminiModelId>(() => {
    return (localStorage.getItem('lucidlog_preferred_model') as GeminiModelId) || 'gemini-3.6-flash';
  });

  const handleSelectModel = (model: GeminiModelId) => {
    setSelectedModel(model);
    localStorage.setItem('lucidlog_preferred_model', model);
  };

  return (
    <div className="min-h-screen bg-[#0F172A] text-slate-200 flex flex-col font-sans relative overflow-x-hidden selection:bg-blue-500/20 selection:text-blue-200">
      {/* Sleek Interface Ambient Radial Glow */}
      <div className="fixed inset-0 pointer-events-none bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-blue-900/20 via-transparent to-transparent z-0" />

      <div className="relative z-10 flex flex-col min-h-screen">
        <Navbar
          onOpenThreatModel={() => setIsThreatModalOpen(true)}
          onOpenConstitution={() => setIsConstitutionOpen(true)}
          activeTab={activeTab}
          onSelectTab={setActiveTab}
        />

        {/* Global Error Banner */}
        {error && (
          <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-4">
            <div className="p-3.5 rounded-xl bg-red-950/60 border border-red-500/40 text-red-300 text-xs flex items-center justify-between shadow-lg">
              <div className="flex items-center gap-2.5">
                <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                <span>{error}</span>
              </div>
              <button
                onClick={clearError}
                className="p-1 text-red-400 hover:text-red-200 rounded cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Main View Area */}
        <div className="flex-1">
          {loading ? (
            <div className="h-[70vh] flex flex-col items-center justify-center space-y-4">
              <div className="w-10 h-10 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
              <p className="text-xs font-mono text-slate-400 tracking-wider">
                Verifying Zero-Trust Identity Session...
              </p>
            </div>
          ) : user ? (
            <Dashboard
              activeTab={activeTab}
              onSelectTab={setActiveTab}
              selectedModel={selectedModel}
              onSelectModel={handleSelectModel}
            />
          ) : (
            <LandingPage
              onOpenThreatModel={() => setIsThreatModalOpen(true)}
              onOpenConstitution={() => setIsConstitutionOpen(true)}
            />
          )}
        </div>
      </div>

      {/* Modals */}
      <ThreatModelModal
        isOpen={isThreatModalOpen}
        onClose={() => setIsThreatModalOpen(false)}
      />
      <ConstitutionModal
        isOpen={isConstitutionOpen}
        onClose={() => setIsConstitutionOpen(false)}
      />
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
