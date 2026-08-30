import React, { useState } from 'react';
import {
  Sparkles,
  Sliders,
  Bell,
  Download,
  Trash2,
  Check,
  Shield,
  Save,
  Moon,
  Sun,
  Laptop,
  Database,
  User,
  LogIn,
  LogOut,
  ShieldCheck,
  Mail,
} from 'lucide-react';
import { UserPreferences, GeminiModelId } from '../types/journal';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { NeuralFlowVisualizer } from './NeuralFlowVisualizer';

interface SettingsViewProps {
  preferences: UserPreferences;
  onUpdatePreferences: (pref: Partial<UserPreferences>) => Promise<void>;
  onExportAll: (format: 'json' | 'markdown') => void;
  onClearAllData: () => Promise<void>;
  onOpenAuthModal?: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  preferences,
  onUpdatePreferences,
  onExportAll,
  onClearAllData,
  onOpenAuthModal,
}) => {
  const { user, signOut, signInWithGoogle } = useAuth();
  const { theme, setTheme, toggleTheme } = useTheme();

  const [aiModel, setAiModel] = useState<GeminiModelId>(
    preferences.aiModel || 'gemini-3.6-flash'
  );
  const [fontSize, setFontSize] = useState<'standard' | 'large' | 'spacious'>(
    preferences.editorFontSize || 'standard'
  );
  const [autoSaveFreq, setAutoSaveFreq] = useState<'instant' | '10s' | 'manual'>('instant');
  const [showMindsetPrompts, setShowMindsetPrompts] = useState(
    preferences.showDailyPrompt !== false
  );
  const [autoTagging, setAutoTagging] = useState(preferences.autoTagging !== false);
  const [weeklyNotifications, setWeeklyNotifications] = useState(
    preferences.weeklyReviewNotifications !== false
  );

  const [isSaved, setIsSaved] = useState(false);

  React.useEffect(() => {
    if (preferences.editorFontSize) {
      setFontSize(preferences.editorFontSize);
    }
    if (preferences.aiModel) {
      setAiModel(preferences.aiModel);
    }
  }, [preferences]);

  const handleFontSizeChange = async (size: 'standard' | 'large' | 'spacious') => {
    setFontSize(size);
    await onUpdatePreferences({ editorFontSize: size });
  };

  const handleSave = async () => {
    await onUpdatePreferences({
      aiModel,
      editorFontSize: fontSize,
      showDailyPrompt: showMindsetPrompts,
      autoTagging,
      weeklyReviewNotifications: weeklyNotifications,
      theme,
    });
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2000);
  };

  return (
    <div id="settings-view-container" className="space-y-5 pb-16">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
        <div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-zinc-900 dark:text-zinc-100">
            Preferences & Settings
          </h1>
          <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            Configure Gemini intelligence models, editor themes, and data security
          </p>
        </div>

        <button
          id="save-preferences-btn"
          onClick={handleSave}
          className="flex items-center gap-1.5 h-9 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-xs transition cursor-pointer self-start sm:self-auto"
        >
          {isSaved ? <Check className="w-4 h-4 text-white" /> : <Save className="w-4 h-4" />}
          <span>{isSaved ? 'Saved' : 'Save Preferences'}</span>
        </button>
      </div>

      {/* Settings Grid / Cards */}
      <div className="space-y-4">
        {/* Card 0: User Account & Authentication */}
        <div className="p-5 rounded-xl bg-white dark:bg-[#111622] border border-zinc-200/90 dark:border-zinc-800/80 shadow-2xs space-y-4">
          <div className="flex items-center justify-between pb-2.5 border-b border-zinc-100 dark:border-zinc-800">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                <User className="w-4 h-4" />
              </div>
              <div>
                <h2 className="font-semibold text-sm text-zinc-900 dark:text-zinc-100">
                  User Account & Identity
                </h2>
                <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                  Firebase Authentication status and personal journal ownership
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">
              <ShieldCheck className="w-4 h-4" />
              <span className="hidden sm:inline">Owner-Bound Isolation</span>
            </div>
          </div>

          {user ? (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-200/70 dark:border-zinc-700/60">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-indigo-600 text-white font-bold text-sm flex items-center justify-center shrink-0 shadow-xs">
                  {user.displayName?.charAt(0).toUpperCase() || 'U'}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                      {user.displayName || 'Akash Guha Thakurata'}
                    </p>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-indigo-100 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 font-semibold">
                      Google OAuth
                    </span>
                  </div>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    {user.email || 'akashgt14@gmail.com'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {onOpenAuthModal && (
                  <button
                    onClick={onOpenAuthModal}
                    className="h-8 px-3 rounded-lg bg-zinc-200/80 dark:bg-zinc-700 hover:bg-zinc-300 dark:hover:bg-zinc-600 text-zinc-800 dark:text-zinc-200 text-xs font-medium transition cursor-pointer"
                  >
                    Switch Account
                  </button>
                )}
                <button
                  id="settings-signout-btn"
                  onClick={signOut}
                  className="h-8 px-3 flex items-center gap-1.5 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/80 text-red-700 dark:text-red-300 hover:bg-red-100 text-xs font-semibold transition cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/20">
              <div>
                <p className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
                  You are currently signed out (Guest Mode)
                </p>
                <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                  Sign in with your Google account to sync records securely across devices.
                </p>
              </div>
              <button
                id="settings-signin-btn"
                onClick={onOpenAuthModal || signInWithGoogle}
                className="h-8 px-4 flex items-center gap-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-xs transition cursor-pointer self-start sm:self-auto"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Sign In with Google</span>
              </button>
            </div>
          )}
        </div>

        {/* Card 1: AI Model Configuration */}
        <div className="p-5 rounded-xl bg-white dark:bg-[#111622] border border-zinc-200/90 dark:border-zinc-800/80 shadow-2xs space-y-4">
          <div className="flex items-center gap-2.5 pb-2.5 border-b border-zinc-100 dark:border-zinc-800">
            <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-semibold text-sm text-zinc-900 dark:text-zinc-100">
                Gemini AI Model
              </h2>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                Default engine for Socratic discussions, cognitive synthesis, and mindset inquiries
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              {
                id: 'gemini-3.6-flash' as GeminiModelId,
                name: 'Gemini 3.6 Flash',
                desc: 'Fast, responsive & balanced for everyday journaling',
                tag: 'Recommended',
              },
              {
                id: 'gemini-3.7-flash' as GeminiModelId,
                name: 'Gemini 3.7 Flash',
                desc: 'Deep reasoning & multi-step cognitive synthesis',
                tag: 'Deep Reasoning',
              },
              {
                id: 'gemini-3.1-flash-lite' as GeminiModelId,
                name: 'Gemini 3.1 Flash Lite',
                desc: 'Low latency, high throughput execution',
                tag: 'Ultra Fast',
              },
            ].map((model) => {
              const isSelected = aiModel === model.id;
              return (
                <button
                  key={model.id}
                  id={`model-option-${model.id}`}
                  onClick={() => setAiModel(model.id)}
                  className={`p-3.5 rounded-xl border text-left transition cursor-pointer flex flex-col justify-between ${
                    isSelected
                      ? 'bg-indigo-50 dark:bg-indigo-950/40 border-indigo-500 text-zinc-900 dark:text-zinc-100 shadow-2xs'
                      : 'bg-zinc-50 dark:bg-zinc-800/50 border-zinc-200/80 dark:border-zinc-700/60 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
                        {model.name}
                      </span>
                      <span className="text-[9px] font-semibold px-1.5 py-0.5 rounded bg-zinc-200/70 dark:bg-zinc-700 text-zinc-700 dark:text-zinc-300">
                        {model.tag}
                      </span>
                    </div>
                    <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-1 leading-relaxed">
                      {model.desc}
                    </p>
                  </div>

                  <div className="mt-3 flex items-center gap-1 text-[11px] font-semibold text-indigo-600 dark:text-indigo-400">
                    {isSelected ? 'Active Model' : 'Select'}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Neural Flow Topology & Inference Telemetry Console */}
          <div className="pt-2">
            <NeuralFlowVisualizer
              preferences={preferences}
              onUpdatePreferences={onUpdatePreferences}
            />
          </div>
        </div>

        {/* Card 2: Canvas & Theme Preferences */}
        <div className="p-5 rounded-xl bg-white dark:bg-[#111622] border border-zinc-200/90 dark:border-zinc-800/80 shadow-2xs space-y-4">
          <div className="flex items-center gap-2.5 pb-2.5 border-b border-zinc-100 dark:border-zinc-800">
            <div className="w-8 h-8 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 flex items-center justify-center">
              <Sliders className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-semibold text-sm text-zinc-900 dark:text-zinc-100">
                Writing Canvas & Appearance
              </h2>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                Customize your visual environment for maximum focus and visual comfort
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block">
                Appearance Mode
              </label>
              <div className="flex items-center gap-1.5 bg-zinc-100 dark:bg-zinc-800/80 p-1 rounded-lg border border-zinc-200/80 dark:border-zinc-700/60">
                <button
                  id="theme-light-btn"
                  onClick={() => setTheme('light')}
                  className={`flex-1 h-8 flex items-center justify-center gap-1.5 rounded-md text-xs font-medium transition cursor-pointer ${
                    theme === 'light'
                      ? 'bg-white text-zinc-900 shadow-xs font-semibold'
                      : 'text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200'
                  }`}
                >
                  <Sun className="w-3.5 h-3.5 text-amber-500" />
                  <span>Light</span>
                </button>
                <button
                  id="theme-dark-btn"
                  onClick={() => setTheme('dark')}
                  className={`flex-1 h-8 flex items-center justify-center gap-1.5 rounded-md text-xs font-medium transition cursor-pointer ${
                    theme === 'dark'
                      ? 'bg-zinc-900 text-white shadow-xs font-semibold'
                      : 'text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200'
                  }`}
                >
                  <Moon className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Dark</span>
                </button>
                <button
                  id="theme-system-btn"
                  onClick={() => setTheme('system')}
                  className={`flex-1 h-8 flex items-center justify-center gap-1.5 rounded-md text-xs font-medium transition cursor-pointer ${
                    theme === 'system'
                      ? 'bg-white dark:bg-zinc-700 text-zinc-900 dark:text-white shadow-xs font-semibold'
                      : 'text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200'
                  }`}
                >
                  <Laptop className="w-3.5 h-3.5" />
                  <span>System</span>
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block">
                Editor Font Scale
              </label>
              <div className="flex items-center gap-2">
                {(['standard', 'large', 'spacious'] as const).map((size) => (
                  <button
                    key={size}
                    id={`font-size-opt-${size}`}
                    onClick={() => handleFontSizeChange(size)}
                    className={`flex-1 h-9 rounded-lg text-xs font-medium capitalize border transition cursor-pointer ${
                      fontSize === size
                        ? 'bg-indigo-50 dark:bg-indigo-950/40 border-indigo-500 text-indigo-700 dark:text-indigo-300 font-semibold shadow-2xs'
                        : 'bg-zinc-50 dark:bg-zinc-800/60 border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-700/50'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Card 3: Automation & Prompts */}
        <div className="p-5 rounded-xl bg-white dark:bg-[#111622] border border-zinc-200/90 dark:border-zinc-800/80 shadow-2xs space-y-4">
          <div className="flex items-center gap-2.5 pb-2.5 border-b border-zinc-100 dark:border-zinc-800">
            <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <Bell className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-semibold text-sm text-zinc-900 dark:text-zinc-100">
                Cognitive Frameworks & Automation
              </h2>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                Control automatic background analysis and LucidLog prompts
              </p>
            </div>
          </div>

          <div className="space-y-2.5">
            <label className="flex items-center justify-between p-3 rounded-lg bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200/70 dark:border-zinc-700/60 cursor-pointer">
              <span className="text-xs font-medium text-zinc-800 dark:text-zinc-200">
                Show Dynamic Mindset Inquiries on Dashboard
              </span>
              <input
                type="checkbox"
                checked={showMindsetPrompts}
                onChange={(e) => setShowMindsetPrompts(e.target.checked)}
                className="w-4 h-4 accent-indigo-600 rounded cursor-pointer"
              />
            </label>

            <label className="flex items-center justify-between p-3 rounded-lg bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200/70 dark:border-zinc-700/60 cursor-pointer">
              <span className="text-xs font-medium text-zinc-800 dark:text-zinc-200">
                Automatic Tag Extraction & Synthesized Summary
              </span>
              <input
                type="checkbox"
                checked={autoTagging}
                onChange={(e) => setAutoTagging(e.target.checked)}
                className="w-4 h-4 accent-indigo-600 rounded cursor-pointer"
              />
            </label>

            <label className="flex items-center justify-between p-3 rounded-lg bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200/70 dark:border-zinc-700/60 cursor-pointer">
              <span className="text-xs font-medium text-zinc-800 dark:text-zinc-200">
                Weekly Pattern Review Notifications
              </span>
              <input
                type="checkbox"
                checked={weeklyNotifications}
                onChange={(e) => setWeeklyNotifications(e.target.checked)}
                className="w-4 h-4 accent-indigo-600 rounded cursor-pointer"
              />
            </label>
          </div>
        </div>

        {/* Card 4: Data Management & Export */}
        <div className="p-5 rounded-xl bg-white dark:bg-[#111622] border border-zinc-200/90 dark:border-zinc-800/80 shadow-2xs space-y-4">
          <div className="flex items-center gap-2.5 pb-2.5 border-b border-zinc-100 dark:border-zinc-800">
            <div className="w-8 h-8 rounded-lg bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 flex items-center justify-center">
              <Database className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-semibold text-sm text-zinc-900 dark:text-zinc-100">
                Data Management & Export
              </h2>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                Export your personal records or manage local state
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <button
              onClick={() => onExportAll('json')}
              className="h-9 flex items-center gap-1.5 px-3.5 rounded-lg bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 text-xs font-medium transition cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Export All Data (JSON)</span>
            </button>

            <button
              onClick={onClearAllData}
              className="h-9 flex items-center gap-1.5 px-3.5 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 hover:bg-red-100 text-xs font-medium transition cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
              <span>Reset Demo State</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
