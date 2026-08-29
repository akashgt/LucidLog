import React from 'react';
import { X, Shield, KeyRound, Lock, Cpu } from 'lucide-react';

interface ConstitutionModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ConstitutionModal: React.FC<ConstitutionModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  const pillars = [
    {
      num: '1',
      title: 'THREAT MODELING & ZERO TRUST',
      icon: Shield,
      color: 'text-amber-400',
      bg: 'bg-amber-400/10',
      description: 'Never trust client-side claims or parameters. All backend endpoints must cryptographically verify incoming Firebase ID Tokens (JWT) using the Firebase Admin SDK / Token Verifier.',
      compliance: 'Verified: All backend routes require cryptographic bearer token headers with verified user UIDs before accessing Gemini or state sinks.',
    },
    {
      num: '2',
      title: 'ZERO HARDCODED SECRETS',
      icon: KeyRound,
      color: 'text-rose-400',
      bg: 'bg-rose-400/10',
      description: 'Absolute zero-tolerance policy for hardcoded API keys or client-side secret exposure. All production secrets MUST be retrieved at runtime on the server using Google Cloud Secret Manager API or runtime container injection.',
      compliance: 'Verified: No API keys exist in client bundles. Secret Manager accessor functions dynamically load credentials at request time.',
    },
    {
      num: '3',
      title: 'MULTI-TENANT ISOLATION & LEAK PREVENTION',
      icon: Lock,
      color: 'text-cyan-400',
      bg: 'bg-cyan-400/10',
      description: 'Implement strict path-based document isolation in Cloud Firestore. Enforce Firestore Security Rules ensuring `request.auth.uid == userId` for all read/write actions.',
      compliance: 'Verified: Rules enforce default deny on root, strict validation schemas, bounded string lengths, and absolute path matching under /users/{userId}/...',
    },
    {
      num: '4',
      title: 'SECURE SERVER-SIDE AI',
      icon: Cpu,
      color: 'text-emerald-400',
      bg: 'bg-emerald-400/10',
      description: 'Direct client-to-Gemini API communication is strictly forbidden. All AI interactions must be brokered through authenticated server-side API handlers with resilient fallback ladders.',
      compliance: 'Verified: Client queries server /api/gemini proxy using Gemini 3.6 Flash fallback ladder (gemini-3.6-flash -> gemini-3.1-flash-lite -> gemini-flash-latest -> gemini-3.7-flash).',
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-700/60 rounded-2xl max-w-3xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-blue-500/10 border border-blue-500/20 text-blue-400">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">
                LucidLog Security Constitution
              </h2>
              <p className="text-xs text-slate-400">
                Enterprise Cloud Security Architecture & Governance Principles
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-4 text-sm text-slate-300">
          <div className="grid gap-4">
            {pillars.map((p) => {
              const Icon = p.icon;
              return (
                <div
                  key={p.num}
                  className="p-4 rounded-xl border border-slate-800 bg-slate-950/40 space-y-2 hover:border-slate-700 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${p.bg} ${p.color}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <h3 className="text-sm font-semibold text-white font-mono tracking-wide">
                      {p.num}. {p.title}
                    </h3>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed pl-11 font-sans">
                    {p.description}
                  </p>
                  <div className="ml-11 mt-2 p-2.5 rounded-lg bg-slate-900 border border-slate-800 text-[11px] text-emerald-400 font-mono">
                    ✓ {p.compliance}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-800 bg-slate-950 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
          >
            Acknowledged
          </button>
        </div>
      </div>
    </div>
  );
};
