import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { AccountSelectorModal } from './AccountSelectorModal';
import {
  Sparkles,
  Shield,
  KeyRound,
  Mic,
  Cpu,
  Trash2,
  CheckCircle2,
  Lock,
  ArrowRight,
  Database,
  Terminal,
  Activity,
  Layers,
  Users,
} from 'lucide-react';

interface LandingPageProps {
  onOpenThreatModel: () => void;
  onOpenConstitution: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  onOpenThreatModel,
  onOpenConstitution,
}) => {
  const { signInWithGoogle, signInAsDemo, loading } = useAuth();
  const [isAccountModalOpen, setIsAccountModalOpen] = useState(false);

  const features = [
    {
      icon: Cpu,
      title: 'Cognitive Thought Partner',
      badge: 'Gemini 3.6 Flash',
      description:
        'Engage in reflective, multi-turn dialogue with an empathetic AI thought partner engineered for deep intellectual synthesis and clarity.',
    },
    {
      icon: Mic,
      title: 'Voice-to-Text Audio Journaling',
      badge: 'Web Speech API',
      description:
        'Capture raw stream-of-consciousness reflections verbally. Transcribed client-side before secure transmission through encrypted channels.',
    },
    {
      icon: Sparkles,
      title: 'Automated Cognitive Synthesis',
      badge: 'Background Trigger',
      description:
        'Upon session closure, automatically generate a crisp 2-sentence synthesis, 3 thematic tags (#growth, #career), and a calibrated sentiment score.',
    },
    {
      icon: Activity,
      title: 'Proactive Blank-Page Prompts',
      badge: 'Personalized AI',
      description:
        'Eliminate staring at an empty cursor. Receive 3 personalized daily introspective questions tailored to your cognitive journey.',
    },
    {
      icon: Lock,
      title: 'Zero Hardcoded Secrets',
      badge: 'Cloud Secret Manager',
      description:
        'Zero API keys stored in client code. Operational credentials dynamically resolved server-side via Google Cloud Secret Manager.',
    },
    {
      icon: Trash2,
      title: 'Right to Be Forgotten',
      badge: 'Hard Wipe Cascade',
      description:
        'Complete data sovereignty. Trigger an atomic cascade wipe permanently purging all user documents and subcollections from Firestore.',
    },
  ];

  const steps = [
    {
      step: '01',
      title: 'Federated Google Sign-In',
      desc: 'Cryptographic authentication via Firebase Auth. No custom passwords stored.',
    },
    {
      step: '02',
      title: 'Server-Side JWT Verification',
      desc: 'Every API interaction cryptographically verified before touching AI models.',
    },
    {
      step: '03',
      title: 'Isolated Multi-Tenant Storage',
      desc: 'Owner-bound ABAC path isolation in Firestore (request.auth.uid == userId).',
    },
  ];

  return (
    <div className="min-h-screen bg-transparent text-slate-200 flex flex-col justify-between">
      {/* Hero Section */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-20 space-y-16">
        {/* Main Headline */}
        <div className="text-center max-w-3xl mx-auto space-y-6">
          <div className="inline-flex items-center gap-2 bg-blue-500/10 border border-blue-500/20 rounded-full px-4 py-1.5">
            <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
            <span className="text-xs font-bold uppercase tracking-widest text-blue-400">
              Enterprise Cloud Security Architected
            </span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-tight">
            Your cognitive<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-400">
              thought partner.
            </span>
          </h1>

          <p className="text-base sm:text-lg text-slate-400 max-w-2xl mx-auto leading-relaxed">
            A production-grade, multi-tenant AI journal powered by <strong className="text-slate-200 font-semibold">Gemini 3.6 Flash</strong>. Secure server-side brokering with Zero-Trust document isolation.
          </p>

          {/* Key Infrastructure Chips */}
          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <div className="px-4 py-3 bg-slate-800/50 rounded-xl border border-slate-700/50 flex flex-col gap-0.5 text-left">
              <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Secret Mgmt</span>
              <span className="text-xs text-blue-400 font-mono font-medium">GCP Secret Mgr</span>
            </div>
            <div className="px-4 py-3 bg-slate-800/50 rounded-xl border border-slate-700/50 flex flex-col gap-0.5 text-left">
              <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Auth Protocol</span>
              <span className="text-xs text-blue-400 font-mono font-medium">Firebase JWT</span>
            </div>
            <div className="px-4 py-3 bg-slate-800/50 rounded-xl border border-slate-700/50 flex flex-col gap-0.5 text-left">
              <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Data Layer</span>
              <span className="text-xs text-blue-400 font-mono font-medium">Firestore IAM</span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
            <button
              onClick={() => setIsAccountModalOpen(true)}
              disabled={loading}
              className="w-full sm:w-auto bg-white text-slate-950 px-7 py-3 rounded-full font-bold text-sm hover:bg-slate-200 shadow-xl shadow-white/10 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <KeyRound className="w-4 h-4" />
              <span>{loading ? 'Authenticating...' : 'Sign in with Google'}</span>
              <ArrowRight className="w-4 h-4 ml-1" />
            </button>

            <button
              onClick={() => setIsAccountModalOpen(true)}
              disabled={loading}
              className="w-full sm:w-auto bg-slate-800/60 hover:bg-slate-800 border border-slate-700 text-slate-200 px-6 py-3 rounded-full font-semibold text-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <Users className="w-4 h-4 text-blue-400" />
              <span>Switch Account / Identity</span>
            </button>
          </div>

          {/* Quick links to security assets */}
          <div className="pt-2 flex items-center justify-center gap-6 text-xs text-slate-400">
            <button
              onClick={onOpenConstitution}
              className="hover:text-blue-300 transition-colors flex items-center gap-1.5 underline decoration-slate-700 underline-offset-4"
            >
              <Shield className="w-3.5 h-3.5 text-blue-400" />
              Read 4-Tenet Security Constitution
            </button>
            <span>•</span>
            <button
              onClick={onOpenThreatModel}
              className="hover:text-red-300 transition-colors flex items-center gap-1.5 underline decoration-slate-700 underline-offset-4"
            >
              <Lock className="w-3.5 h-3.5 text-red-400" />
              View 5-Zone Threat Summary
            </button>
          </div>
        </div>

        {/* Live Architecture Flow Diagram Card */}
        <div className="p-6 sm:p-8 rounded-2xl bg-slate-800/30 border border-slate-700/50 shadow-2xl backdrop-blur-sm relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-10">
            <Layers className="w-48 h-48 text-blue-400" />
          </div>

          <div className="relative z-10 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-4">
              <div>
                <span className="text-xs font-mono text-blue-400 uppercase tracking-wider">
                  Zero-Trust Architecture
                </span>
                <h3 className="text-lg font-bold text-white">
                  LucidLog Data Flow & Security Perimeters
                </h3>
              </div>
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-500/10 text-emerald-400 text-xs font-mono border border-emerald-500/20">
                  <CheckCircle2 className="w-3 h-3" />
                  E2E Authenticated
                </span>
              </div>
            </div>

            {/* Visual Pipeline Nodes */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs font-mono">
              {/* Node 1 */}
              <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2">
                <div className="text-slate-400 flex items-center justify-between">
                  <span>1. Client Surface</span>
                  <Mic className="w-4 h-4 text-blue-400" />
                </div>
                <p className="font-semibold text-slate-100 font-sans text-sm">
                  Voice / Text Input
                </p>
                <p className="text-[11px] text-slate-400 font-sans leading-relaxed">
                  Browser Web Speech API & React frontend. Obtains Firebase ID token.
                </p>
              </div>

              {/* Node 2 */}
              <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2">
                <div className="text-slate-400 flex items-center justify-between">
                  <span>2. Backend Broker</span>
                  <Shield className="w-4 h-4 text-cyan-400" />
                </div>
                <p className="font-semibold text-slate-100 font-sans text-sm">
                  Express API Gateway
                </p>
                <p className="text-[11px] text-slate-400 font-sans leading-relaxed">
                  Cryptographic JWT verification + Google Cloud Secret Manager resolution.
                </p>
              </div>

              {/* Node 3 */}
              <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2">
                <div className="text-slate-400 flex items-center justify-between">
                  <span>3. AI Engine</span>
                  <Cpu className="w-4 h-4 text-indigo-400" />
                </div>
                <p className="font-semibold text-slate-100 font-sans text-sm">
                  Gemini 3.6 Flash
                </p>
                <p className="text-[11px] text-slate-400 font-sans leading-relaxed">
                  Multi-turn conversation + cognitive synthesis fallback ladder.
                </p>
              </div>

              {/* Node 4 */}
              <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2">
                <div className="text-slate-400 flex items-center justify-between">
                  <span>4. Persistence</span>
                  <Database className="w-4 h-4 text-blue-400" />
                </div>
                <p className="font-semibold text-slate-100 font-sans text-sm">
                  Cloud Firestore
                </p>
                <p className="text-[11px] text-slate-400 font-sans leading-relaxed">
                  Isolated path <code className="text-blue-300 font-mono">/users/{'{uid}'}</code> with strict IAM rules.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Feature Grid */}
        <div className="space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Engineered for Cognitive Expansion
            </h2>
            <p className="text-sm text-slate-400">
              Every capability is designed to bridge the gap between fleeting thoughts and structured insight.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f, i) => {
              const Icon = f.icon;
              return (
                <div
                  key={i}
                  className="p-6 rounded-2xl bg-slate-800/30 border border-slate-700/50 hover:border-blue-500/40 transition-all space-y-4 group shadow-xl backdrop-blur-sm"
                >
                  <div className="flex items-center justify-between">
                    <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-blue-400 group-hover:text-blue-300 transition-colors">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-slate-900 text-slate-400 border border-slate-700/50">
                      {f.badge}
                    </span>
                  </div>
                  <h3 className="text-base font-semibold text-slate-100">
                    {f.title}
                  </h3>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    {f.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* 3 Step Protocol */}
        <div className="p-8 rounded-2xl border border-slate-700/50 bg-slate-800/30 backdrop-blur-sm space-y-8">
          <div className="text-center max-w-xl mx-auto space-y-1">
            <span className="text-xs font-mono uppercase text-blue-400 tracking-wider font-bold">
              The Security Lifecycle
            </span>
            <h3 className="text-xl font-bold text-white">
              How Zero-Trust Protects Your Introspection
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {steps.map((s, idx) => (
              <div key={idx} className="space-y-2">
                <div className="text-2xl font-black font-mono text-blue-500/40">
                  {s.step}
                </div>
                <h4 className="text-sm font-semibold text-slate-200">
                  {s.title}
                </h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                  {s.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </main>

      {/* Footer / Constitution Section Bar */}
      <footer className="border-t border-slate-800 bg-slate-950/80 py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6 text-xs text-slate-400">
          <div className="space-y-1 text-center md:text-left">
            <div className="flex items-center justify-center md:justify-start gap-2">
              <div className="h-5 w-5 rounded-md bg-blue-600 flex items-center justify-center text-white text-xs font-bold shadow-md shadow-blue-500/20">
                L
              </div>
              <span className="font-bold text-slate-200 uppercase tracking-widest text-[11px]">
                Security Constitution
              </span>
            </div>
            <p className="text-[11px] text-slate-400 max-w-sm">
              Zero-trust server-side AI brokering with cryptographically verified Firestore path isolation.
            </p>
          </div>

          <div className="flex items-center gap-8 text-center">
            <div className="flex flex-col gap-0.5">
              <span className="text-blue-400 font-bold text-base font-mono">Phase 1</span>
              <span className="text-[10px] text-slate-400 uppercase tracking-wider">Auth & Isolation</span>
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="text-slate-400 font-bold text-base font-mono opacity-60">Phase 2</span>
              <span className="text-[10px] text-slate-400 uppercase tracking-wider">Multi-turn Chat</span>
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="text-slate-400 font-bold text-base font-mono opacity-60">Phase 3</span>
              <span className="text-[10px] text-slate-400 uppercase tracking-wider">Synthesis</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 bg-slate-900 border border-slate-700/60 rounded-lg px-3 py-2">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
              <span className="text-[11px] font-mono text-slate-300 uppercase tracking-tight">
                Firestore Isolation: Active
              </span>
            </div>
            <button
              onClick={onOpenConstitution}
              className="hover:text-blue-300 transition-colors p-2 text-slate-400"
              title="Security Constitution"
            >
              <Shield className="w-4 h-4" />
            </button>
            <button
              onClick={onOpenThreatModel}
              className="hover:text-red-300 transition-colors p-2 text-slate-400"
              title="Threat Model"
            >
              <Lock className="w-4 h-4" />
            </button>
          </div>
        </div>
      </footer>

      {/* Account Selector Modal */}
      <AccountSelectorModal
        isOpen={isAccountModalOpen}
        onClose={() => setIsAccountModalOpen(false)}
      />
    </div>
  );
};
