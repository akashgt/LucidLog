import React from 'react';
import {
  LayoutDashboard,
  PenSquare,
  BookOpen,
  MessageSquareText,
  TrendingUp,
  Target,
  Settings,
  LogOut,
  LogIn,
  Sparkles,
  ShieldCheck,
  X,
  Activity,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export type TabType =
  | 'dashboard'
  | 'new_journal'
  | 'history'
  | 'conversations'
  | 'insights'
  | 'goals'
  | 'settings';

interface SidebarProps {
  activeTab: TabType;
  onSelectTab: (tab: TabType) => void;
  onOpenThreatModel?: () => void;
  onOpenConstitution?: () => void;
  onOpenAuthModal?: () => void;
  onOpenNeuralFlowModal?: () => void;
  isOpenMobile?: boolean;
  onCloseMobile?: () => void;
  sessionsCount?: number;
  activeGoalsCount?: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onSelectTab,
  onOpenThreatModel,
  onOpenConstitution,
  onOpenAuthModal,
  onOpenNeuralFlowModal,
  isOpenMobile,
  onCloseMobile,
  sessionsCount,
  activeGoalsCount,
}) => {
  const { user, signOut, signInWithGoogle } = useAuth();

  const displayName = user?.displayName || (user?.email ? user.email.split('@')[0] : 'Guest Writer');
  const email = user?.email || 'Not signed in';
  const initial = user?.displayName
    ? user.displayName.charAt(0).toUpperCase()
    : user?.email
    ? user.email.charAt(0).toUpperCase()
    : 'G';

  const navItems = [
    { id: 'dashboard' as TabType, label: 'Dashboard', icon: LayoutDashboard },
    {
      id: 'new_journal' as TabType,
      label: 'New Journal',
      icon: PenSquare,
      badge: 'WRITE',
    },
    {
      id: 'history' as TabType,
      label: 'Saved Entries (Archive)',
      icon: BookOpen,
      badge: typeof sessionsCount === 'number' && sessionsCount > 0 ? String(sessionsCount) : undefined,
    },
    {
      id: 'conversations' as TabType,
      label: 'AI Dialogue Partner',
      icon: MessageSquareText,
    },
    {
      id: 'insights' as TabType,
      label: 'Insights & Review',
      icon: TrendingUp,
    },
    {
      id: 'goals' as TabType,
      label: 'Goals & Milestones',
      icon: Target,
      badge: typeof activeGoalsCount === 'number' && activeGoalsCount > 0 ? `${activeGoalsCount}` : undefined,
    },
    { id: 'settings' as TabType, label: 'Settings', icon: Settings },
  ];

  const handleNavClick = (tab: TabType) => {
    onSelectTab(tab);
    if (onCloseMobile) onCloseMobile();
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpenMobile && (
        <div
          id="mobile-sidebar-backdrop"
          onClick={onCloseMobile}
          className="fixed inset-0 bg-black/60 backdrop-blur-xs z-40 lg:hidden transition-opacity"
        />
      )}

      {/* Main Sidebar Element */}
      <aside
        id="app-sidebar"
        className={`fixed top-0 bottom-0 left-0 z-50 w-64 bg-white dark:bg-[#0E131F] border-r border-zinc-200/90 dark:border-zinc-800/80 flex flex-col justify-between transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          isOpenMobile ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Top App Logo & Nav */}
        <div className="flex flex-col h-full overflow-hidden">
          {/* Logo Header */}
          <div className="h-16 px-5 border-b border-zinc-100 dark:border-zinc-800/80 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-indigo-600 dark:bg-indigo-500 text-white flex items-center justify-center font-serif text-base font-bold shadow-xs">
                L
              </div>
              <div className="flex flex-col">
                <span className="font-serif text-base font-bold tracking-tight text-zinc-900 dark:text-zinc-100 leading-tight">
                  LucidLog
                </span>
                <span className="text-[10px] font-medium text-zinc-400 dark:text-zinc-500 tracking-wide">
                  Cognitive Journal
                </span>
              </div>
            </div>

            {/* Mobile close button */}
            {isOpenMobile && (
              <button
                onClick={onCloseMobile}
                className="lg:hidden p-1.5 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Nav Links List */}
          <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  id={`nav-item-${item.id}`}
                  onClick={() => handleNavClick(item.id)}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-medium transition-colors cursor-pointer group ${
                    isActive
                      ? 'bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 font-semibold'
                      : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100/70 dark:hover:bg-zinc-800/50'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon
                      className={`w-4 h-4 transition-colors shrink-0 ${
                        isActive
                          ? 'text-indigo-600 dark:text-indigo-400'
                          : 'text-zinc-400 dark:text-zinc-500 group-hover:text-zinc-600 dark:group-hover:text-zinc-300'
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                  </div>
                  {item.badge && (
                    <span className="text-[9px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-indigo-100 dark:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300 shrink-0">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Section: Security & Profile */}
        <div className="p-3 border-t border-zinc-100 dark:border-zinc-800/80 space-y-2 shrink-0 bg-zinc-50/50 dark:bg-zinc-900/30">
          {onOpenNeuralFlowModal && (
            <button
              id="sidebar-neural-flow-btn"
              onClick={onOpenNeuralFlowModal}
              className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-zinc-900 dark:bg-[#0c1220] hover:bg-zinc-800 dark:hover:bg-[#141d33] border border-zinc-700 dark:border-[#1e2d4a] text-zinc-200 text-[11px] font-mono transition cursor-pointer shadow-2xs"
            >
              <div className="flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
                <span className="font-bold">FLUX Neural Flow</span>
              </div>
              <span className="text-[9px] px-1.5 py-0.2 bg-cyan-500/20 text-cyan-300 rounded font-bold">
                TOPOLOGY
              </span>
            </button>
          )}

          {onOpenThreatModel && (
            <button
              id="sidebar-security-badge"
              onClick={onOpenThreatModel}
              className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-zinc-100 dark:bg-zinc-800/60 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 text-[11px] font-medium transition cursor-pointer"
            >
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>Zero-Trust Shield</span>
              </div>
              <span className="text-[9px] px-1.5 py-0.2 bg-emerald-500/10 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 rounded font-mono font-bold">
                AUDITED
              </span>
            </button>
          )}

          {/* User Profile / Auth State Bar */}
          {user ? (
            <div className="p-2 rounded-lg bg-white dark:bg-zinc-800/80 border border-zinc-200/60 dark:border-zinc-700/50 flex items-center justify-between shadow-2xs">
              <div
                onClick={onOpenAuthModal}
                className="flex items-center gap-2.5 min-w-0 pr-2 cursor-pointer hover:opacity-80 transition"
                title="View Account Details"
              >
                <div className="w-7 h-7 rounded-md bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300 flex items-center justify-center font-bold text-xs shrink-0 overflow-hidden">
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
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                    {displayName}
                  </p>
                  <p className="text-[10px] text-zinc-400 dark:text-zinc-500 truncate">
                    {email}
                  </p>
                </div>
              </div>

              <button
                id="sidebar-signout-btn"
                onClick={signOut}
                title="Sign Out"
                className="p-1.5 text-zinc-400 hover:text-red-600 dark:hover:text-red-400 rounded-md hover:bg-red-50 dark:hover:bg-red-950/30 transition cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              id="sidebar-signin-btn"
              onClick={onOpenAuthModal || signInWithGoogle}
              className="w-full h-9 flex items-center justify-center gap-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-xs transition cursor-pointer"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Sign In</span>
            </button>
          )}
        </div>
      </aside>
    </>
  );
};
