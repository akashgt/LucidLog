import React, { useState } from 'react';
import {
  Search,
  Sparkles,
  Sun,
  Moon,
  Bell,
  Menu,
  X,
  Shield,
  FileCode2,
  LogIn,
  Activity,
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';

interface HeaderProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onOpenQuickTalk: () => void;
  onOpenThreatModel: () => void;
  onOpenConstitution: () => void;
  onOpenNeuralFlowModal?: () => void;
  onOpenAuthModal?: () => void;
  onToggleMobileSidebar?: () => void;
  onSelectTab?: (tab: any) => void;
}

export const Header: React.FC<HeaderProps> = ({
  searchQuery,
  onSearchChange,
  onOpenQuickTalk,
  onOpenThreatModel,
  onOpenConstitution,
  onOpenNeuralFlowModal,
  onOpenAuthModal,
  onToggleMobileSidebar,
  onSelectTab,
}) => {
  const { isDark, toggleTheme } = useTheme();
  const { user } = useAuth();
  const [showNotifications, setShowNotifications] = useState(false);

  const displayName = user?.displayName || (user?.email ? user.email.split('@')[0] : 'Guest');
  const initial = displayName.charAt(0).toUpperCase() || 'G';

  const notifications = [
    {
      id: 'n1',
      title: 'Active Writing Streak: 3 Days',
      desc: 'You logged LucidLog entries on 3 consecutive days. Great momentum!',
      time: 'Today',
      read: false,
    },
    {
      id: 'n2',
      title: 'Gemini Pattern Synthesized',
      desc: 'High focus observed on deep work & morning routines.',
      time: 'Yesterday',
      read: true,
    },
  ];

  return (
    <header
      id="main-app-header"
      className="sticky top-0 z-30 h-16 bg-white/90 dark:bg-[#0E131F]/90 backdrop-blur-md border-b border-zinc-200/80 dark:border-zinc-800/80 px-4 sm:px-6 transition-colors duration-200"
    >
      <div className="h-full flex items-center justify-between gap-3">
        {/* Left: Mobile Hamburger & Search Input */}
        <div className="flex items-center gap-3 flex-1 max-w-xl">
          {onToggleMobileSidebar && (
            <button
              id="mobile-sidebar-toggle-btn"
              onClick={onToggleMobileSidebar}
              className="lg:hidden p-2 rounded-lg text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition cursor-pointer"
              aria-label="Open sidebar"
            >
              <Menu className="w-5 h-5" />
            </button>
          )}

          <div className="relative w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400 dark:text-zinc-500" />
            <input
              id="global-search-input"
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search LucidLogs, insights, tags..."
              className="w-full h-9 pl-9 pr-4 text-xs sm:text-sm bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700/80 rounded-lg text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition"
            />
          </div>
        </div>

        {/* Right Tools: Quick AI, Threat Model, Theme Toggle, Notifications, Profile */}
        <div className="flex items-center gap-2">
          {/* Quick Talk to Gemini Button */}
          <button
            id="header-talk-to-gemini-btn"
            onClick={onOpenQuickTalk}
            className="flex items-center gap-1.5 h-9 px-3 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white transition shadow-xs cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Talk to Gemini</span>
          </button>

          {/* Security Auditing Direct Modals */}
          {/* Cognitive Topology / FLUX Quick Pill */}
          {onOpenNeuralFlowModal && (
            <button
              id="header-neural-flow-btn"
              onClick={onOpenNeuralFlowModal}
              title="Cognitive Topology & FLUX Telemetry"
              className="h-9 px-2.5 rounded-lg flex items-center gap-1.5 bg-zinc-900 dark:bg-[#0c1220] hover:bg-zinc-800 dark:hover:bg-[#131d33] border border-zinc-700 dark:border-[#1e2d4a] text-cyan-400 text-xs font-mono transition cursor-pointer shadow-2xs"
            >
              <Activity className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
              <span className="hidden sm:inline text-[11px] font-bold text-zinc-200">
                FLUX
              </span>
              <div className="flex items-center gap-0.5 h-2.5">
                <span className="w-0.5 h-2 bg-cyan-400 rounded-full" />
                <span className="w-0.5 h-3 bg-indigo-400 rounded-full" />
                <span className="w-0.5 h-1.5 bg-cyan-400 rounded-full" />
                <span className="w-0.5 h-2.5 bg-emerald-400 rounded-full" />
              </div>
            </button>
          )}

          <button
            id="header-threat-model-btn"
            onClick={onOpenThreatModel}
            title="Threat Model Summary"
            className="hidden md:flex items-center gap-1 h-9 px-2.5 rounded-lg text-xs font-medium text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-zinc-700/70 transition cursor-pointer"
          >
            <Shield className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>Threat Model</span>
          </button>

          <button
            id="header-constitution-btn"
            onClick={onOpenConstitution}
            title="Security Constitution & Walkthrough"
            className="hidden xl:flex items-center gap-1 h-9 px-2.5 rounded-lg text-xs font-medium text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-zinc-700/70 transition cursor-pointer"
          >
            <FileCode2 className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
            <span>Constitution</span>
          </button>

          {/* Theme Toggle Button */}
          <button
            id="header-theme-toggle-btn"
            onClick={toggleTheme}
            title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className="w-9 h-9 flex items-center justify-center rounded-lg text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-zinc-700/70 transition cursor-pointer"
          >
            {isDark ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4 text-zinc-600" />
            )}
          </button>

          {/* Notifications Dropdown */}
          <div className="relative">
            <button
              id="header-notifications-btn"
              onClick={() => setShowNotifications(!showNotifications)}
              className="w-9 h-9 flex items-center justify-center rounded-lg text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-zinc-700/70 transition cursor-pointer relative"
            >
              <Bell className="w-4 h-4" />
              <span className="absolute top-2 right-2 w-1.5 h-1.5 rounded-full bg-indigo-500" />
            </button>

            {showNotifications && (
              <div
                id="notifications-popover"
                className="absolute right-0 mt-2 w-80 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-lg p-3 z-50 animate-in fade-in zoom-in-95 duration-150"
              >
                <div className="flex items-center justify-between pb-2 border-b border-zinc-100 dark:border-zinc-800 px-1">
                  <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                    Notifications
                  </span>
                  <button
                    onClick={() => setShowNotifications(false)}
                    className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300 p-0.5 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="mt-2 space-y-1.5">
                  {notifications.map((n) => (
                    <div
                      key={n.id}
                      className="p-2.5 rounded-lg bg-zinc-50 dark:bg-zinc-800/50 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition text-xs space-y-0.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-zinc-900 dark:text-zinc-200">
                          {n.title}
                        </span>
                        <span className="text-[10px] text-zinc-400">
                          {n.time}
                        </span>
                      </div>
                      <p className="text-zinc-500 dark:text-zinc-400 text-[11px] leading-relaxed">
                        {n.desc}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* User Profile Avatar / Sign In */}
          {user ? (
            <button
              id="header-profile-avatar-btn"
              onClick={() => (onOpenAuthModal ? onOpenAuthModal() : onSelectTab && onSelectTab('settings'))}
              title={`Account (${user.email || displayName})`}
              className="w-8 h-8 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center justify-center shadow-xs transition cursor-pointer shrink-0 overflow-hidden"
            >
              {user.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={displayName}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              ) : (
                initial
              )}
            </button>
          ) : (
            <button
              id="header-signin-btn"
              onClick={onOpenAuthModal}
              className="h-8 px-2.5 flex items-center gap-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-xs transition cursor-pointer shrink-0"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Sign In</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
