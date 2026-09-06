import React, { useState } from 'react';
import {
  PenSquare,
  Sparkles,
  Sun,
  TrendingUp,
  ArrowRight,
  RefreshCw,
  Flame,
  BookOpen,
  Target,
  FileText,
  Clock,
  Compass,
  Activity,
  Share2,
  Cpu,
  Brain,
  CheckCircle2,
  Circle,
  Plus,
  Calendar,
  ChevronRight,
  X,
  Loader2,
} from 'lucide-react';
import { JournalSession, GoalItem } from '../types/journal';
import { useAuth } from '../context/AuthContext';

interface DashboardViewProps {
  sessions: JournalSession[];
  goals: GoalItem[];
  onSelectTab: (tab: any) => void;
  onOpenSession?: (session: JournalSession) => void;
  onToggleMilestone?: (goalId: string, milestoneId: string) => Promise<void>;
  onCreateGoal?: (goal: Partial<GoalItem>) => Promise<void>;
  onStartLogWithPrompt: (promptText: string) => void;
  onOpenQuickTalk: () => void;
  onOpenNeuralFlowModal?: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  sessions,
  goals,
  onSelectTab,
  onOpenSession,
  onToggleMilestone,
  onCreateGoal,
  onStartLogWithPrompt,
  onOpenQuickTalk,
  onOpenNeuralFlowModal,
}) => {
  const { user, getIdToken } = useAuth();
  const displayName = user?.displayName || (user?.email ? user.email.split('@')[0] : 'Writer');
  const firstName = displayName.split(' ')[0] || 'Writer';

  // Format today's date
  const todayFormatted = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  // Calculate live stats
  const totalEntries = sessions.length;
  const totalWords = sessions.reduce(
    (acc, s) =>
      acc +
      (s.wordCount ||
        (s.content ? s.content.trim().split(/\s+/).filter(Boolean).length : 0)),
    0
  );
  const activeGoalsCount = goals.filter((g) => g.status === 'in_progress').length;
  const completedMilestonesCount = goals
    .flatMap((g) => g.milestones)
    .filter((m) => m.completed).length;
  const totalMilestonesCount = goals.flatMap((g) => g.milestones).length;

  // Dynamic mindset prompts
  const [promptsList, setPromptsList] = useState<Array<{ category: string; promptText: string }>>([
    {
      category: 'CLARITY',
      promptText: 'What is the single most essential outcome that would make today a success?',
    },
    {
      category: 'STRATEGY',
      promptText: 'Where in your current routine are you trading long-term leverage for short-term comfort?',
    },
    {
      category: 'DECOMPRESS',
      promptText: 'What tension or cognitive friction occurred today that you can consciously release?',
    },
    {
      category: 'GROWTH',
      promptText: 'What decision gave you the highest compounding return over the past month?',
    },
  ]);
  const [currentPromptIndex, setCurrentPromptIndex] = useState(0);
  const [isRefreshingPrompt, setIsRefreshingPrompt] = useState(false);

  // Quick goal creation state
  const [showQuickGoalModal, setShowQuickGoalModal] = useState(false);
  const [quickGoalTitle, setQuickGoalTitle] = useState('');
  const [quickGoalDesc, setQuickGoalDesc] = useState('');
  const [quickGoalMilestone, setQuickGoalMilestone] = useState('');
  const [isSavingGoal, setIsSavingGoal] = useState(false);

  const handleSaveQuickGoal = async () => {
    if (!quickGoalTitle.trim() || !onCreateGoal) return;
    setIsSavingGoal(true);
    try {
      const milestones = quickGoalMilestone.trim()
        ? [{ id: `m_${Date.now()}_0`, text: quickGoalMilestone.trim(), completed: false }]
        : [];

      await onCreateGoal({
        title: quickGoalTitle.trim(),
        description: quickGoalDesc.trim(),
        status: 'in_progress',
        milestones,
      });

      setQuickGoalTitle('');
      setQuickGoalDesc('');
      setQuickGoalMilestone('');
      setShowQuickGoalModal(false);
    } catch (err) {
      console.error('Failed to create goal from dashboard:', err);
    } finally {
      setIsSavingGoal(false);
    }
  };

  const activePrompt = promptsList[currentPromptIndex];

  const handleNextPrompt = async () => {
    setIsRefreshingPrompt(true);
    try {
      const token = await getIdToken();
      const res = await fetch('/api/prompts/refresh', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token || (user?.isDemo ? 'demo-jwt-token-for-' + user.uid : 'demo-jwt-token')}`,
        },
        body: JSON.stringify({ theme: 'deep clarity, strategic leverage, and mindfulness' }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.prompts && data.prompts.length > 0) {
          setPromptsList((prev) => [...prev, ...data.prompts]);
          setCurrentPromptIndex((prev) => (prev + 1) % (promptsList.length + data.prompts.length));
        } else {
          setCurrentPromptIndex((prev) => (prev + 1) % promptsList.length);
        }
      } else {
        setCurrentPromptIndex((prev) => (prev + 1) % promptsList.length);
      }
    } catch {
      setCurrentPromptIndex((prev) => (prev + 1) % promptsList.length);
    } finally {
      setTimeout(() => setIsRefreshingPrompt(false), 300);
    }
  };

  const actionCards = [
    {
      id: 'act-new-journal',
      title: 'New Journal',
      desc: 'Freeform stream of consciousness or guided inquiry',
      icon: PenSquare,
      badge: 'Capture',
      action: () => onSelectTab('new_journal'),
    },
    {
      id: 'act-talk-gemini',
      title: 'Socratic Partner',
      desc: 'Deep multi-turn exploration with Gemini reasoning',
      icon: Sparkles,
      badge: 'Dialogue',
      action: onOpenQuickTalk,
    },
    {
      id: 'act-daily-log',
      title: 'Daily Calibration',
      desc: 'Review daily outcomes, cognitive friction, and tomorrow',
      icon: Compass,
      badge: 'Structure',
      action: () =>
        onStartLogWithPrompt(
          'Daily LucidLog: What went exceptionally well today, what friction occurred, and what is my primary high-leverage focus for tomorrow?'
        ),
    },
    {
      id: 'act-view-insights',
      title: 'Synthesis & Trends',
      desc: 'Mood distributions, recurring concepts, and breakthroughs',
      icon: TrendingUp,
      badge: 'Analytics',
      action: () => onSelectTab('insights'),
    },
  ];

  return (
    <div id="dashboard-view-container" className="space-y-6 pb-12">
      {/* Top Welcome Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">
              {todayFormatted}
            </span>
            <span className="text-zinc-300 dark:text-zinc-700">•</span>
            <span className="text-xs text-zinc-500 dark:text-zinc-400">
              Personal Workspace
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-zinc-900 dark:text-zinc-100 mt-1">
            Welcome back, {firstName}
          </h1>
        </div>

        <button
          id="dashboard-write-log-btn"
          onClick={() => onSelectTab('new_journal')}
          className="self-start sm:self-auto flex items-center gap-2 h-10 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-xs transition cursor-pointer"
        >
          <PenSquare className="w-4 h-4" />
          <span>Write LucidLog</span>
        </button>
      </div>

      {/* 4 Action Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {actionCards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.id}
              id={card.id}
              onClick={card.action}
              className="p-4 rounded-xl bg-white dark:bg-[#111622] border border-zinc-200/90 dark:border-zinc-800/80 text-left transition hover:border-indigo-300 dark:hover:border-indigo-600/50 hover:shadow-xs group cursor-pointer flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                    {card.badge}
                  </span>
                </div>
                <h3 className="font-semibold text-zinc-900 dark:text-zinc-100 text-sm">
                  {card.title}
                </h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 leading-relaxed">
                  {card.desc}
                </p>
              </div>

              <div className="mt-4 pt-2 border-t border-zinc-100 dark:border-zinc-800/60 flex items-center justify-between text-xs font-medium text-zinc-600 dark:text-zinc-400 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                <span>Launch</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </button>
          );
        })}
      </div>

      {/* 4 Stat Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="p-4 rounded-xl bg-white dark:bg-[#111622] border border-zinc-200/90 dark:border-zinc-800/80">
          <div className="flex items-center justify-between text-zinc-500 dark:text-zinc-400 text-[11px] font-semibold uppercase tracking-wider">
            <span>Total Entries</span>
            <BookOpen className="w-3.5 h-3.5 text-zinc-400" />
          </div>
          <div className="text-2xl font-serif font-bold text-zinc-900 dark:text-zinc-100 mt-1.5">
            {totalEntries}
          </div>
          <p className="text-[11px] text-zinc-400 dark:text-zinc-500 mt-1">
            Persisted LucidLogs
          </p>
        </div>

        <div className="p-4 rounded-xl bg-white dark:bg-[#111622] border border-zinc-200/90 dark:border-zinc-800/80">
          <div className="flex items-center justify-between text-zinc-500 dark:text-zinc-400 text-[11px] font-semibold uppercase tracking-wider">
            <span>Active Streak</span>
            <Flame className="w-3.5 h-3.5 text-indigo-500" />
          </div>
          <div className="text-2xl font-serif font-bold text-zinc-900 dark:text-zinc-100 mt-1.5">
            3 days
          </div>
          <p className="text-[11px] text-emerald-600 dark:text-emerald-400 mt-1 font-medium flex items-center gap-1">
            <span>Consistent habit</span>
          </p>
        </div>

        <div className="p-4 rounded-xl bg-white dark:bg-[#111622] border border-zinc-200/90 dark:border-zinc-800/80">
          <div className="flex items-center justify-between text-zinc-500 dark:text-zinc-400 text-[11px] font-semibold uppercase tracking-wider">
            <span>Words Written</span>
            <FileText className="w-3.5 h-3.5 text-zinc-400" />
          </div>
          <div className="text-2xl font-serif font-bold text-zinc-900 dark:text-zinc-100 mt-1.5">
            {totalWords}
          </div>
          <p className="text-[11px] text-zinc-400 dark:text-zinc-500 mt-1">
            Avg. {totalEntries > 0 ? Math.round(totalWords / totalEntries) : 0} w/entry
          </p>
        </div>

        <div className="p-4 rounded-xl bg-white dark:bg-[#111622] border border-zinc-200/90 dark:border-zinc-800/80">
          <div className="flex items-center justify-between text-zinc-500 dark:text-zinc-400 text-[11px] font-semibold uppercase tracking-wider">
            <span>Milestones Done</span>
            <Target className="w-3.5 h-3.5 text-zinc-400" />
          </div>
          <div className="text-2xl font-serif font-bold text-zinc-900 dark:text-zinc-100 mt-1.5">
            {completedMilestonesCount}/{totalMilestonesCount || 0}
          </div>
          <p className="text-[11px] text-indigo-600 dark:text-indigo-400 mt-1 font-medium">
            {activeGoalsCount} active goals
          </p>
        </div>
      </div>

      {/* Dynamic Sections: Recent Saved Entries & Active Goals & Milestones */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Recent Saved Entries Section (7 cols) */}
        <div className="lg:col-span-7 p-5 rounded-2xl bg-white dark:bg-[#111622] border border-zinc-200/90 dark:border-zinc-800/80 shadow-2xs flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-zinc-100 dark:border-zinc-800/80">
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                <h3 className="text-sm font-serif font-bold text-zinc-900 dark:text-zinc-100">
                  Recent Saved Entries
                </h3>
                {sessions.length > 0 && (
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 font-semibold">
                    {sessions.length} total
                  </span>
                )}
              </div>
              <button
                id="view-all-saved-entries-btn"
                onClick={() => onSelectTab('history')}
                className="flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 transition cursor-pointer"
              >
                <span>View in Archive</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {sessions.length === 0 ? (
              <div className="py-8 text-center space-y-3">
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  You haven't recorded any entries yet. Save your first reflection!
                </p>
                <button
                  id="dashboard-write-first-entry-btn"
                  onClick={() => onSelectTab('new_journal')}
                  className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition cursor-pointer"
                >
                  <PenSquare className="w-3.5 h-3.5" />
                  <span>Start New Entry</span>
                </button>
              </div>
            ) : (
              <div className="divide-y divide-zinc-100 dark:divide-zinc-800/60 mt-1">
                {sessions.slice(0, 3).map((session) => (
                  <div
                    key={session.id}
                    id={`recent-entry-item-${session.id}`}
                    onClick={() => (onOpenSession ? onOpenSession(session) : onSelectTab('history'))}
                    className="py-3 px-2 -mx-2 rounded-xl hover:bg-zinc-50 dark:hover:bg-zinc-800/40 transition cursor-pointer group flex items-start justify-between gap-3"
                  >
                    <div className="space-y-1 min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <h4 className="text-xs sm:text-sm font-serif font-bold text-zinc-900 dark:text-zinc-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition truncate">
                          {session.title || 'Untitled LucidLog'}
                        </h4>
                        {session.mood && (
                          <span className="text-[10px] px-1.5 py-0.2 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 shrink-0 font-medium capitalize">
                            {session.mood}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-zinc-500 dark:text-zinc-400 line-clamp-2 leading-relaxed">
                        {session.coreInsight || session.summary || session.content?.slice(0, 140) || 'No preview text.'}
                      </p>
                      <div className="flex items-center gap-3 text-[10px] text-zinc-400 pt-0.5">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {new Date(session.createdAt || Date.now()).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                          })}
                        </span>
                        <span>•</span>
                        <span>{session.wordCount || 0} words</span>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-zinc-400 group-hover:text-indigo-600 group-hover:translate-x-0.5 transition shrink-0 mt-1" />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Active Goals & Milestones Section (5 cols) */}
        <div className="lg:col-span-5 p-5 rounded-2xl bg-white dark:bg-[#111622] border border-zinc-200/90 dark:border-zinc-800/80 shadow-2xs flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-zinc-100 dark:border-zinc-800/80">
              <div className="flex items-center gap-2">
                <Target className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <h3 className="text-sm font-serif font-bold text-zinc-900 dark:text-zinc-100">
                  Active Goals
                </h3>
                {activeGoalsCount > 0 && (
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 font-semibold">
                    {activeGoalsCount} active
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                {onCreateGoal && (
                  <button
                    id="dashboard-new-goal-modal-btn"
                    onClick={() => setShowQuickGoalModal(true)}
                    className="flex items-center gap-1 text-[11px] font-semibold px-2 py-1 rounded bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 transition cursor-pointer"
                  >
                    <Plus className="w-3 h-3" />
                    <span>New Goal</span>
                  </button>
                )}
                <button
                  id="dashboard-view-all-goals-btn"
                  onClick={() => onSelectTab('goals')}
                  className="text-xs font-semibold text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 transition cursor-pointer flex items-center gap-1"
                >
                  <span>All</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            </div>

            {goals.length === 0 ? (
              <div className="py-8 text-center space-y-3">
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  No goals set yet. Break your intentions into tangible milestones!
                </p>
                {onCreateGoal && (
                  <button
                    id="dashboard-create-first-goal-btn"
                    onClick={() => setShowQuickGoalModal(true)}
                    className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Set Up New Goal</span>
                  </button>
                )}
              </div>
            ) : (
              <div className="space-y-3 mt-3">
                {goals.filter((g) => g.status === 'in_progress').slice(0, 3).map((goal) => {
                  const totalM = goal.milestones.length;
                  const completedM = goal.milestones.filter((m) => m.completed).length;
                  const pct = totalM > 0 ? Math.round((completedM / totalM) * 100) : 0;
                  return (
                    <div
                      key={goal.id}
                      id={`dashboard-goal-item-${goal.id}`}
                      className="p-3 rounded-xl bg-zinc-50/70 dark:bg-zinc-800/40 border border-zinc-200/70 dark:border-zinc-700/50 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-serif font-bold text-zinc-900 dark:text-zinc-100 truncate">
                          {goal.title}
                        </span>
                        <span className="text-[10px] font-mono text-zinc-500 dark:text-zinc-400 shrink-0 font-medium">
                          {completedM}/{totalM} ({pct}%)
                        </span>
                      </div>

                      {/* Progress bar */}
                      <div className="w-full h-1.5 bg-zinc-200 dark:bg-zinc-700 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-emerald-500 rounded-full transition-all duration-300"
                          style={{ width: `${pct}%` }}
                        />
                      </div>

                      {/* Top milestone checkoffs */}
                      {goal.milestones.length > 0 && (
                        <div className="space-y-1 pt-1">
                          {goal.milestones.slice(0, 2).map((m) => (
                            <button
                              key={m.id}
                              id={`toggle-milestone-${goal.id}-${m.id}`}
                              onClick={() => onToggleMilestone && onToggleMilestone(goal.id, m.id)}
                              className="w-full flex items-center gap-2 text-left text-[11px] text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-zinc-100 transition cursor-pointer group"
                            >
                              {m.completed ? (
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                              ) : (
                                <Circle className="w-3.5 h-3.5 text-zinc-400 group-hover:text-zinc-600 dark:group-hover:text-zinc-300 shrink-0" />
                              )}
                              <span className={`truncate ${m.completed ? 'line-through text-zinc-400 dark:text-zinc-500' : ''}`}>
                                {m.text}
                              </span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 2 Bottom Cards: Dynamic Mindset Inquiry & Gemini Synthesis */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5">
        {/* Mindset Prompt Card (7 cols) */}
        <div className="lg:col-span-7 p-5 rounded-xl bg-white dark:bg-[#111622] border border-zinc-200/90 dark:border-zinc-800/80 flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300">
                Inquiry: {activePrompt.category}
              </span>
              <button
                id="refresh-mindset-prompt-btn"
                onClick={handleNextPrompt}
                disabled={isRefreshingPrompt}
                className="flex items-center gap-1 text-xs text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200 transition cursor-pointer"
              >
                <RefreshCw
                  className={`w-3 h-3 ${isRefreshingPrompt ? 'animate-spin' : ''}`}
                />
                <span>Generate Another</span>
              </button>
            </div>

            <p className="text-base sm:text-lg font-serif text-zinc-900 dark:text-zinc-100 font-medium mt-3 leading-snug">
              "{activePrompt.promptText}"
            </p>
          </div>

          <div className="flex items-center gap-2 pt-1">
            <button
              id="reflect-on-prompt-btn"
              onClick={() => onStartLogWithPrompt(activePrompt.promptText)}
              className="flex items-center gap-1.5 h-8 px-3 rounded-lg bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-white text-zinc-100 dark:text-zinc-900 text-xs font-semibold transition cursor-pointer"
            >
              <PenSquare className="w-3.5 h-3.5" />
              <span>LucidLog on this</span>
            </button>
          </div>
        </div>

        {/* Gemini Synthesis Insight Card (5 cols) */}
        <div className="lg:col-span-5 p-5 rounded-xl bg-indigo-50/60 dark:bg-indigo-950/20 border border-indigo-200/70 dark:border-indigo-800/40 flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
              <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
                Gemini Cognitive Pattern
              </span>
            </div>

            <p className="text-xs sm:text-sm font-medium text-zinc-800 dark:text-zinc-200 mt-2 leading-relaxed">
              Your recent entries indicate steady focus on deep work and strategic clarity, with a desire to minimize reactive interruptions.
            </p>
          </div>

          <button
            id="explore-synthesis-link-btn"
            onClick={() => onSelectTab('insights')}
            className="flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
          >
            <span>Explore full synthesis review</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Cognitive Neural Topology & FLUX Bar */}
      {onOpenNeuralFlowModal && (
        <div
          id="dashboard-neural-topology-card"
          onClick={onOpenNeuralFlowModal}
          className="p-4 sm:p-5 rounded-2xl bg-[#090d16] text-white border border-[#1b2742] hover:border-cyan-500/50 transition cursor-pointer shadow-lg group relative overflow-hidden"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-10">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#121c33] border border-[#233559] flex items-center justify-center text-cyan-400 group-hover:scale-105 transition">
                <Activity className="w-5 h-5 animate-pulse text-cyan-400" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-bold text-white group-hover:text-cyan-300 transition">
                    Cognitive Neural Flow Topology
                  </h3>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-blue-600/30 border border-blue-500/50 text-blue-300 font-semibold">
                    FLUX ACTIVE
                  </span>
                </div>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Vector Store (768-Dim) • Context Fusion Node • Balanced Intuition (0.55)
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 self-end sm:self-center">
              <div className="hidden md:flex items-center gap-4 text-xs font-mono text-zinc-400 pr-2 border-r border-[#1e2d4a]">
                <span>Load: <strong className="text-white font-bold">48 tokens</strong></span>
                <span>Match: <strong className="text-cyan-400 font-bold">98.2%</strong></span>
                <span>Latency: <strong className="text-indigo-400 font-bold">3.10s</strong></span>
              </div>
              <span className="text-xs font-semibold text-cyan-400 group-hover:text-cyan-300 flex items-center gap-1">
                Tune Topology <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Quick Goal Creation Modal */}
      {showQuickGoalModal && (
        <div
          id="dashboard-quick-goal-modal-backdrop"
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            id="dashboard-quick-goal-modal"
            className="w-full max-w-md bg-white dark:bg-[#111622] rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-2xl p-6 space-y-4 animate-in fade-in zoom-in-95"
          >
            <div className="flex items-center justify-between pb-3 border-b border-zinc-100 dark:border-zinc-800/80">
              <div className="flex items-center gap-2">
                <Target className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <h3 className="text-base font-serif font-bold text-zinc-900 dark:text-zinc-100">
                  Set Up New Goal
                </h3>
              </div>
              <button
                id="close-quick-goal-modal-btn"
                onClick={() => setShowQuickGoalModal(false)}
                className="p-1 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 block mb-1">
                  Goal Title *
                </label>
                <input
                  id="quick-goal-title-input"
                  type="text"
                  value={quickGoalTitle}
                  onChange={(e) => setQuickGoalTitle(e.target.value)}
                  placeholder="e.g. 90-Minute Morning Deep Work Focus"
                  className="w-full h-9 px-3 text-xs sm:text-sm bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 rounded-lg text-zinc-900 dark:text-zinc-100 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/30"
                  autoFocus
                />
              </div>

              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 block mb-1">
                  Description / Intention (Optional)
                </label>
                <textarea
                  id="quick-goal-desc-input"
                  value={quickGoalDesc}
                  onChange={(e) => setQuickGoalDesc(e.target.value)}
                  rows={2}
                  placeholder="Why is this goal important? What is the intended outcome?"
                  className="w-full p-2.5 text-xs bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 rounded-lg text-zinc-900 dark:text-zinc-100 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/30 resize-none"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 block mb-1">
                  First Milestone (Optional)
                </label>
                <input
                  id="quick-goal-milestone-input"
                  type="text"
                  value={quickGoalMilestone}
                  onChange={(e) => setQuickGoalMilestone(e.target.value)}
                  placeholder="e.g. Block 8:00am-9:30am on calendar tomorrow"
                  className="w-full h-9 px-3 text-xs bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 rounded-lg text-zinc-900 dark:text-zinc-100 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/30"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-zinc-100 dark:border-zinc-800/80">
              <button
                type="button"
                onClick={() => setShowQuickGoalModal(false)}
                className="h-8 px-3 rounded-lg text-xs font-semibold text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                id="save-quick-goal-submit-btn"
                type="button"
                onClick={handleSaveQuickGoal}
                disabled={!quickGoalTitle.trim() || isSavingGoal}
                className="flex items-center gap-1.5 h-8 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition cursor-pointer disabled:opacity-50"
              >
                {isSavingGoal && <Loader2 className="w-3 h-3 animate-spin" />}
                <span>{isSavingGoal ? 'Saving Goal...' : 'Save & Show on Dashboard'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
