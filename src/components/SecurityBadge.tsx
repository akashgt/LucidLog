import React from 'react';
import { ShieldCheck, Lock, Database } from 'lucide-react';

export const SecurityBadge: React.FC = () => {
  return (
    <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900/80 border border-slate-700/60 text-slate-300 text-xs font-medium tracking-wide shadow-sm backdrop-blur-sm">
      <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
      <span className="text-slate-200 font-semibold">Zero-Trust Enforced</span>
      <span className="text-slate-600">•</span>
      <span className="flex items-center gap-1 text-slate-400">
        <Lock className="w-3 h-3 text-blue-400" />
        <span className="text-blue-300/90 font-mono text-[11px]">Secret Manager</span>
      </span>
      <span className="text-slate-600">•</span>
      <span className="flex items-center gap-1 text-slate-400">
        <Database className="w-3 h-3 text-cyan-400" />
        <span className="text-cyan-300/90 font-mono text-[11px]">Firestore IAM</span>
      </span>
    </div>
  );
};
