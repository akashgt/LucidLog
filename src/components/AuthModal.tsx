import React, { useState, useRef, useEffect } from 'react';
import {
  X,
  LogIn,
  ArrowRight,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose }) => {
  const {
    user,
    signInWithGoogle,
    handleGoogleCredential,
    signInWithCustomIdentity,
    signOut,
    loading,
    error,
    clearError,
  } = useAuth();

  const [customEmail, setCustomEmail] = useState('');
  const [customName, setCustomName] = useState('');
  const [showAccountInput, setShowAccountInput] = useState(false);
  const emailInputRef = useRef<HTMLInputElement>(null);
  const gsiBtnRef = useRef<HTMLDivElement>(null);

  // Initialize and mount Google Identity Services official button
  useEffect(() => {
    if (!isOpen || user) return;

    let isMounted = true;
    const setupGsi = () => {
      if (!isMounted) return;
      if (typeof window !== 'undefined' && (window as any).google?.accounts?.id && gsiBtnRef.current) {
        try {
          (window as any).google.accounts.id.initialize({
            client_id: '459942140617-ng107khr04dm773fnrm0ejo41qui8562.apps.googleusercontent.com',
            callback: async (response: any) => {
              if (response?.credential) {
                await handleGoogleCredential(response.credential);
                onClose();
              }
            },
            auto_select: false,
            cancel_on_tap_outside: true,
          });

          gsiBtnRef.current.innerHTML = '';
          (window as any).google.accounts.id.renderButton(gsiBtnRef.current, {
            type: 'standard',
            theme: 'outline',
            size: 'large',
            text: 'continue_with',
            shape: 'rectangular',
            logo_alignment: 'left',
            width: gsiBtnRef.current.offsetWidth || 340,
          });
        } catch (err) {
          console.warn('Google Identity button render note:', err);
        }
      }
    };

    if ((window as any).google?.accounts?.id) {
      setupGsi();
    } else {
      const interval = setInterval(() => {
        if ((window as any).google?.accounts?.id) {
          clearInterval(interval);
          setupGsi();
        }
      }, 250);
      return () => {
        isMounted = false;
        clearInterval(interval);
      };
    }

    return () => {
      isMounted = false;
    };
  }, [isOpen, user, handleGoogleCredential, onClose]);

  if (!isOpen) return null;

  const handleGoogleSignIn = async () => {
    clearError();
    await signInWithGoogle();
    if (!error) {
      onClose();
    } else {
      setShowAccountInput(true);
      setTimeout(() => {
        emailInputRef.current?.focus();
      }, 150);
    }
  };

  const handleCustomSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customEmail.trim()) return;
    await signInWithCustomIdentity(customEmail, customName);
    onClose();
  };

  const handleOpenStandalone = () => {
    if (typeof window !== 'undefined') {
      window.open(window.location.origin, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <div
      id="auth-modal-backdrop"
      className="fixed inset-0 bg-black/65 backdrop-blur-xs z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        id="auth-modal-card"
        className="bg-white dark:bg-[#111622] border border-zinc-200/80 dark:border-zinc-800 rounded-2xl w-full max-w-md shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-6 pb-5 border-b border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
              {user ? 'Account' : 'Sign In'}
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
              {user ? 'Manage your active session' : 'Sign in to sync your entries and reflections'}
            </p>
          </div>
          <button
            id="close-auth-modal-btn"
            onClick={onClose}
            className="p-1.5 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 rounded-lg cursor-pointer transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body Content */}
        <div className="p-6 space-y-5">
          {user ? (
            /* Signed In State View */
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200/80 dark:border-zinc-700/60 flex items-center gap-3.5">
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={user.displayName || 'User'}
                    className="w-11 h-11 rounded-full object-cover border border-zinc-200 dark:border-zinc-700 shrink-0"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="w-11 h-11 rounded-full bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 font-semibold text-sm flex items-center justify-center shrink-0">
                    {user.displayName?.charAt(0).toUpperCase() || (user.email ? user.email.charAt(0).toUpperCase() : 'U')}
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                    {user.displayName || (user.email ? user.email.split('@')[0] : 'User')}
                  </p>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate mt-0.5">
                    {user.email || 'user@lucidlog.internal'}
                  </p>
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  id="auth-signout-btn"
                  onClick={async () => {
                    await signOut();
                    onClose();
                  }}
                  className="flex-1 h-10 flex items-center justify-center gap-2 rounded-lg bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 text-xs font-semibold transition cursor-pointer"
                >
                  <LogIn className="w-3.5 h-3.5 rotate-180" />
                  <span>Sign Out</span>
                </button>
                <button
                  id="auth-done-btn"
                  onClick={onClose}
                  className="flex-1 h-10 rounded-lg bg-zinc-900 hover:bg-zinc-800 dark:bg-white dark:hover:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-semibold transition cursor-pointer"
                >
                  Done
                </button>
              </div>
            </div>
          ) : (
            /* Signed Out State View */
            <div className="space-y-4">
              {/* Official Google Sign-In */}
              <div className="space-y-2">
                <div
                  id="gsi-official-button-wrapper"
                  ref={gsiBtnRef}
                  className="flex justify-center w-full min-h-[42px] overflow-hidden rounded-lg"
                />

                <button
                  id="modal-google-signin-btn"
                  onClick={handleGoogleSignIn}
                  disabled={loading}
                  className="w-full h-10 flex items-center justify-center gap-2.5 rounded-lg bg-white hover:bg-zinc-50 dark:bg-zinc-850 dark:hover:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 text-zinc-700 dark:text-zinc-200 font-medium text-xs transition cursor-pointer disabled:opacity-50"
                >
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
                  <span>{loading ? 'Connecting...' : 'Sign in with Google'}</span>
                </button>
              </div>

              {error && (
                <div className="p-3 rounded-lg bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/40 text-xs text-red-700 dark:text-red-300">
                  {error}
                </div>
              )}

              <div className="relative flex items-center justify-center my-3">
                <div className="border-t border-zinc-200 dark:border-zinc-800 w-full" />
                <span className="bg-white dark:bg-[#111622] px-3 text-[11px] text-zinc-400 dark:text-zinc-500 font-medium">
                  or continue with email
                </span>
              </div>

              {/* Standard Email Input Form */}
              <form onSubmit={handleCustomSubmit} className="space-y-3">
                <div>
                  <label className="text-xs font-medium text-zinc-700 dark:text-zinc-300 block mb-1">
                    Email address
                  </label>
                  <input
                    ref={emailInputRef}
                    type="email"
                    required
                    value={customEmail}
                    onChange={(e) => setCustomEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full h-10 px-3 text-xs bg-white dark:bg-zinc-850 border border-zinc-300 dark:border-zinc-700 rounded-lg text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 focus:outline-hidden focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-400"
                  />
                </div>

                <div>
                  <label className="text-xs font-medium text-zinc-700 dark:text-zinc-300 block mb-1">
                    Full name <span className="text-zinc-400 font-normal">(optional)</span>
                  </label>
                  <input
                    type="text"
                    value={customName}
                    onChange={(e) => setCustomName(e.target.value)}
                    placeholder="Your Name"
                    className="w-full h-10 px-3 text-xs bg-white dark:bg-zinc-850 border border-zinc-300 dark:border-zinc-700 rounded-lg text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 focus:outline-hidden focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-400"
                  />
                </div>

                <button
                  id="submit-any-email-btn"
                  type="submit"
                  disabled={loading || !customEmail.trim()}
                  className="w-full h-10 rounded-lg bg-zinc-900 hover:bg-zinc-800 dark:bg-white dark:hover:bg-zinc-100 disabled:opacity-50 text-white dark:text-zinc-900 text-xs font-semibold transition cursor-pointer flex items-center justify-center gap-2"
                >
                  <span>Continue</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
