import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  Shield,
  LogIn,
  LogOut,
  User,
  FileText,
  ChevronDown,
  Archive,
  Compass,
} from 'lucide-react';
import { AccountSelectorModal } from './AccountSelectorModal';

export type ActiveNavTab = 'workbench' | 'sessions';

interface NavbarProps {
  onOpenThreatModel: () => void;
  onOpenConstitution: () => void;
  activeTab?: ActiveNavTab;
  onSelectTab?: (tab: ActiveNavTab) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  onOpenThreatModel,
  onOpenConstitution,
  activeTab = 'workbench',
  onSelectTab,
}) => {
  const { user, signOut, loading } = useAuth();
  const [isAccountModalOpen, setIsAccountModalOpen] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b border-slate-800 bg-slate-950/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
          {/* Brand Logo */}
          <div
            onClick={() => onSelectTab?.('workbench')}
            className="flex items-center gap-3 cursor-pointer group shrink-0"
          >
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20 group-hover:scale-105 transition-transform">
              <svg viewBox="0 0 24 24" className="w-6 h-6 text-white" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M12 3L4 9v12h16V9l-8-6z"></path>
              </svg>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl sm:text-2xl font-bold tracking-tight text-white">
                  Lucid<span className="text-blue-400">Log</span>
                </span>
                <span className="hidden lg:inline-block text-[10px] uppercase font-bold tracking-widest px-2.5 py-0.5 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20">
                  Zero-Trust
                </span>
              </div>
              <p className="text-[10px] text-slate-400 hidden sm:block">
                Cognitive Journal & Introspective Partner
              </p>
            </div>
          </div>

          {/* Navigation Tabs for Authenticated Sessions */}
          {user && onSelectTab && (
            <nav className="hidden md:flex items-center gap-1 bg-slate-900/90 p-1 rounded-2xl border border-slate-800 shadow-inner">
              <button
                type="button"
                onClick={() => onSelectTab('workbench')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                  activeTab === 'workbench'
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                }`}
              >
                <Compass className="w-3.5 h-3.5" />
                <span>Workbench</span>
              </button>

              <button
                type="button"
                onClick={() => onSelectTab('sessions')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                  activeTab === 'sessions'
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                }`}
              >
                <Archive className="w-3.5 h-3.5" />
                <span>Archive</span>
              </button>
            </nav>
          )}

          {/* Action Controls */}
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={onOpenConstitution}
              className="hidden lg:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-800 hover:border-slate-700 bg-slate-900/60 hover:bg-slate-900 text-slate-300 text-xs font-medium transition-colors cursor-pointer"
            >
              <Shield className="w-3.5 h-3.5 text-blue-400" />
              <span>Constitution</span>
            </button>

            <button
              onClick={onOpenThreatModel}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-red-500/30 hover:border-red-500/50 bg-red-950/30 hover:bg-red-950/50 text-red-300 text-xs font-medium transition-colors cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5 text-red-400" />
              <span>Threats</span>
            </button>

            <div className="h-5 w-px bg-slate-800 mx-0.5 hidden sm:block" />

            {user ? (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsAccountModalOpen(true)}
                  className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 hover:bg-slate-850 transition-all text-left cursor-pointer"
                  title="Switch Identity or View Session Info"
                >
                  <div className="w-6 h-6 rounded-full bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-300 text-xs font-bold shrink-0 overflow-hidden">
                    {user.photoURL ? (
                      <img
                        src={user.photoURL}
                        alt={user.displayName || 'User'}
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <User className="w-3.5 h-3.5" />
                    )}
                  </div>
                  <div className="hidden sm:block text-left">
                    <p className="text-xs font-medium text-slate-200 truncate max-w-[110px]">
                      {user.displayName}
                    </p>
                  </div>
                  <ChevronDown className="w-3 h-3 text-slate-400 shrink-0" />
                </button>

                <button
                  onClick={signOut}
                  title="Sign Out"
                  className="p-2 rounded-xl border border-slate-800 hover:border-slate-700 bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => setIsAccountModalOpen(true)}
                disabled={loading}
                className="inline-flex items-center gap-2 bg-white text-slate-950 px-4 py-2 rounded-full font-bold text-xs hover:bg-slate-200 shadow-lg shadow-white/10 transition-all cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>{loading ? 'Authenticating...' : 'Sign In with Google'}</span>
              </button>
            )}
          </div>
        </div>

        {/* Mobile Navigation Row */}
        {user && onSelectTab && (
          <div className="md:hidden flex items-center justify-around border-t border-slate-850 px-2 py-2 bg-slate-950">
            <button
              onClick={() => onSelectTab('workbench')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 ${
                activeTab === 'workbench' ? 'bg-blue-600 text-white' : 'text-slate-400'
              }`}
            >
              <Compass className="w-3.5 h-3.5" />
              <span>Workbench</span>
            </button>
            <button
              onClick={() => onSelectTab('sessions')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 ${
                activeTab === 'sessions' ? 'bg-blue-600 text-white' : 'text-slate-400'
              }`}
            >
              <Archive className="w-3.5 h-3.5" />
              <span>Archive</span>
            </button>
          </div>
        )}
      </header>

      {/* Account Selector Modal */}
      <AccountSelectorModal
        isOpen={isAccountModalOpen}
        onClose={() => setIsAccountModalOpen(false)}
      />
    </>
  );
};
