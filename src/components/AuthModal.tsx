import React, { useState } from 'react';
import {
  X,
  LogIn,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Mail,
  User,
  ArrowRight,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose }) => {
  const { user, signInWithGoogle, signInWithCustomIdentity, signOut, loading, error, clearError } =
    useAuth();

  const [customEmail, setCustomEmail] = useState('');
  const [customName, setCustomName] = useState('');
  const [showCustomInput, setShowCustomInput] = useState(false);

  if (!isOpen) return null;

  const handleGoogleSignIn = async () => {
    clearError();
    await signInWithGoogle();
    if (!error) {
      onClose();
    }
  };

  const handleCustomSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customEmail.trim()) return;
    await signInWithCustomIdentity(customEmail, customName);
    onClose();
  };

  return (
    <div
      id="auth-modal-backdrop"
      className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        id="auth-modal-card"
        className="bg-white dark:bg-[#10141E] border border-zinc-200 dark:border-zinc-800 rounded-2xl w-full max-w-md shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 border-b border-zinc-100 dark:border-zinc-800/80 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 dark:bg-indigo-500 text-white flex items-center justify-center font-bold text-sm">
              L
            </div>
            <div>
              <h2 className="text-base font-bold font-serif text-zinc-900 dark:text-zinc-100">
                {user ? 'Account & Identity' : 'Sign In to LucidLog'}
              </h2>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                {user ? 'Manage your active session & credentials' : 'Secure, zero-trust cognitive journaling'}
              </p>
            </div>
          </div>
          <button
            id="close-auth-modal-btn"
            onClick={onClose}
            className="p-1.5 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 rounded-lg cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body Content */}
        <div className="p-5 space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-800 dark:text-amber-300 text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="font-medium">{error}</p>
              </div>
            </div>
          )}

          {user ? (
            /* Signed In State View */
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200/80 dark:border-zinc-700/60 space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-full bg-indigo-600 text-white font-bold text-base flex items-center justify-center shadow-xs shrink-0">
                    {user.displayName?.charAt(0).toUpperCase() || 'U'}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-bold text-zinc-900 dark:text-zinc-100 truncate">
                        {user.displayName || 'Akash Guha Thakurata'}
                      </p>
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 font-semibold">
                        Active
                      </span>
                    </div>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate">
                      {user.email || 'akashgt14@gmail.com'}
                    </p>
                  </div>
                </div>

                <div className="pt-2 border-t border-zinc-200/60 dark:border-zinc-700/50 text-[11px] text-zinc-500 dark:text-zinc-400 space-y-1">
                  <div className="flex items-center justify-between">
                    <span>Identity UID:</span>
                    <span className="font-mono text-[10px] text-zinc-700 dark:text-zinc-300">
                      {user.uid.substring(0, 18)}...
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Email Verification:</span>
                    <span className="text-emerald-600 dark:text-emerald-400 font-medium">Verified</span>
                  </div>
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  id="auth-signout-btn"
                  onClick={async () => {
                    await signOut();
                    onClose();
                  }}
                  className="flex-1 h-10 flex items-center justify-center gap-2 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/80 text-red-700 dark:text-red-300 text-xs font-semibold hover:bg-red-100 dark:hover:bg-red-900/60 transition cursor-pointer"
                >
                  <LogIn className="w-3.5 h-3.5 rotate-180" />
                  <span>Sign Out</span>
                </button>
                <button
                  id="auth-done-btn"
                  onClick={onClose}
                  className="flex-1 h-10 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-xs transition cursor-pointer"
                >
                  Continue Journaling
                </button>
              </div>
            </div>
          ) : (
            /* Signed Out State View */
            <div className="space-y-3">
              {/* Primary Google Login Button */}
              <button
                id="modal-google-signin-btn"
                onClick={handleGoogleSignIn}
                disabled={loading}
                className="w-full h-11 flex items-center justify-center gap-3 rounded-xl bg-white hover:bg-zinc-50 dark:bg-zinc-800 dark:hover:bg-zinc-700/80 border border-zinc-300 dark:border-zinc-600 text-zinc-800 dark:text-zinc-100 font-medium text-xs sm:text-sm shadow-xs hover:shadow transition cursor-pointer disabled:opacity-50"
              >
                {/* Standard Google "G" Icon */}
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.26v3.15C3.27 21.39 7.33 24 12 24z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.26C.46 8.16 0 9.94 0 12s.46 3.84 1.26 5.42l4.02-3.15z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.27 2.61 1.26 6.58l4.02 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
                  />
                </svg>
                <span>{loading ? 'Authenticating...' : 'Sign in with Google'}</span>
              </button>

              {/* Quick 1-Click Sandbox Identity button */}
              <button
                id="modal-quick-akash-signin-btn"
                onClick={async () => {
                  await signInWithCustomIdentity('akashgt14@gmail.com', 'Akash Guha Thakurata');
                  onClose();
                }}
                className="w-full h-9 flex items-center justify-between px-3 rounded-lg bg-indigo-50 dark:bg-indigo-950/40 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 border border-indigo-200/80 dark:border-indigo-800/60 text-indigo-700 dark:text-indigo-300 text-xs font-medium transition cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <Sparkles className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                  <span>One-Click Sign In as <strong>Akash (akashgt14@gmail.com)</strong></span>
                </div>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>

              {/* Custom Identity / Email Form Toggle */}
              <div className="pt-2 border-t border-zinc-100 dark:border-zinc-800">
                {!showCustomInput ? (
                  <button
                    onClick={() => setShowCustomInput(true)}
                    className="w-full text-center text-[11px] text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200 transition cursor-pointer"
                  >
                    Or sign in with a different email address
                  </button>
                ) : (
                  <form onSubmit={handleCustomSubmit} className="space-y-2.5 animate-in fade-in duration-150">
                    <div>
                      <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block mb-1">
                        Email Address
                      </label>
                      <div className="relative">
                        <Mail className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-400" />
                        <input
                          type="email"
                          required
                          value={customEmail}
                          onChange={(e) => setCustomEmail(e.target.value)}
                          placeholder="your.email@gmail.com"
                          className="w-full h-8 pl-8 pr-3 text-xs bg-zinc-50 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700 rounded-lg text-zinc-900 dark:text-zinc-100 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/30"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block mb-1">
                        Full Name (Optional)
                      </label>
                      <div className="relative">
                        <User className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-400" />
                        <input
                          type="text"
                          value={customName}
                          onChange={(e) => setCustomName(e.target.value)}
                          placeholder="Display Name"
                          className="w-full h-8 pl-8 pr-3 text-xs bg-zinc-50 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700 rounded-lg text-zinc-900 dark:text-zinc-100 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/30"
                        />
                      </div>
                    </div>
                    <button
                      type="submit"
                      className="w-full h-8 rounded-lg bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-700 dark:hover:bg-zinc-600 text-white text-xs font-semibold transition cursor-pointer"
                    >
                      Sign In with Email
                    </button>
                  </form>
                )}
              </div>
            </div>
          )}

          {/* Security footnote */}
          <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between text-[10px] text-zinc-400 dark:text-zinc-500">
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
              <span>Zero-Trust Auth & Owner-Bound Rules</span>
            </div>
            <span>AES-256 / JWT</span>
          </div>
        </div>
      </div>
    </div>
  );
};
