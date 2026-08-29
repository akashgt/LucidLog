import React from 'react';
import { X, ShieldAlert, CheckCircle2, AlertTriangle } from 'lucide-react';

interface ThreatModelModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ThreatModelModal: React.FC<ThreatModelModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  const threats = [
    {
      zone: '1. Input Surfaces',
      vectors: 'User prompt injection, malformed audio streams, untrusted JSON requests, XSS via journal content',
      countermeasures: 'Server-side JSON schema validation, input size bounds (max 8000 chars), strict text encoding, defensive null-safe destructuring, and stripping dangerous characters before model ingestion.',
      status: 'Enforced',
    },
    {
      zone: '2. Planning & Reasoning',
      vectors: 'System prompt override, jailbreaking cognitive thought partner persona, leakage of internal instructions',
      countermeasures: 'Immutable server-side system instructions, separated execution context, structured JSON schema response formatting, and zero client-side access to raw LLM system prompts.',
      status: 'Enforced',
    },
    {
      zone: '3. Tool Execution',
      vectors: 'Unauthorized backend execution, SSRF via external URLs, privilege escalation over system tools',
      countermeasures: 'All AI calls constrained to server-side Gemini 3.6 Flash fallback ladder. No arbitrary code execution sinks. Explicit whitelist of backend endpoints with Firebase JWT token authentication.',
      status: 'Enforced',
    },
    {
      zone: '4. Memory & State',
      vectors: 'Cross-tenant document leakage in Firestore, orphaned subcollections, session hijacking, unauthenticated reads',
      countermeasures: 'Hardened Firestore Security Rules (`request.auth.uid == userId`), default-deny catchall (`match /{document=**} { allow read, write: if false; }`), strict ABAC rules, and cascading hard-wipe transaction support.',
      status: 'Enforced',
    },
    {
      zone: '5. Inter-System Communication',
      vectors: 'Gemini API key theft from browser, unencrypted tokens in transit, hardcoded service account keys',
      countermeasures: 'Zero hardcoded secrets. Production secrets retrieved dynamically via Google Cloud Secret Manager API on the server. Client communicates exclusively over HTTPS with ephemeral Firebase JWTs.',
      status: 'Enforced',
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-700/60 rounded-2xl max-w-4xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                Agentic Threat Model Summary Table
                <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-mono">
                  OWASP Top 10 + LLM Top 10
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                5-Zone Zero-Trust Architectural Security Assessment for LucidLog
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
          <div className="p-3.5 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-start gap-3">
            <AlertTriangle className="w-4 h-4 text-blue-400 mt-0.5 shrink-0" />
            <p className="text-xs text-blue-200/90 leading-relaxed">
              Every feature and data transaction in LucidLog is audited across these five operational threat vectors before deployment. Zero trust is assumed across all client-side inputs and identity claims.
            </p>
          </div>

          <div className="overflow-x-auto border border-slate-800 rounded-xl">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-950 border-b border-slate-800 text-xs uppercase tracking-wider text-slate-400 font-mono">
                  <th className="p-3.5 w-1/4">Threat Zone</th>
                  <th className="p-3.5 w-1/3">Attack Vectors & Vulnerabilities</th>
                  <th className="p-3.5">Architectural Countermeasures</th>
                  <th className="p-3.5 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 text-xs">
                {threats.map((t, idx) => (
                  <tr key={idx} className="hover:bg-slate-800/40 transition-colors">
                    <td className="p-3.5 font-semibold text-slate-100 align-top font-sans">
                      {t.zone}
                    </td>
                    <td className="p-3.5 text-slate-400 align-top leading-relaxed font-sans">
                      {t.vectors}
                    </td>
                    <td className="p-3.5 text-slate-300 align-top leading-relaxed font-sans">
                      {t.countermeasures}
                    </td>
                    <td className="p-3.5 text-center align-top">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-medium">
                        <CheckCircle2 className="w-3 h-3" />
                        {t.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-800 bg-slate-950 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
          >
            Close Threat Model
          </button>
        </div>
      </div>
    </div>
  );
};
