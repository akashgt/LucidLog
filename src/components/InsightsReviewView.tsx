import React, { useState, useMemo } from 'react';
import {
  Sparkles,
  BarChart3,
  Calendar,
  Smile,
  Tag,
  Loader2,
  X,
  Lightbulb,
  CheckCircle2,
  TrendingUp,
  FileText,
} from 'lucide-react';
import { JournalSession, WeeklyMonthlyReview } from '../types/journal';
import { MOOD_OPTIONS } from '../data/reflectionBlueprints';
import { useAuth } from '../context/AuthContext';

interface InsightsReviewViewProps {
  sessions: JournalSession[];
  onSelectTagFilter: (tag: string) => void;
}

export const InsightsReviewView: React.FC<InsightsReviewViewProps> = ({
  sessions,
  onSelectTagFilter,
}) => {
  const { user, getIdToken } = useAuth();
  const [isGeneratingReview, setIsGeneratingReview] = useState(false);
  const [activeReview, setActiveReview] = useState<WeeklyMonthlyReview | null>(null);

  // Compute Volume
  const totalLogs = sessions.length;

  // Compute Mood Distribution
  const moodDistribution = useMemo(() => {
    const counts: Record<string, number> = {};
    sessions.forEach((s) => {
      const m = s.mood || 'thoughtful';
      counts[m] = (counts[m] || 0) + 1;
    });

    return MOOD_OPTIONS.map((mood) => {
      const count = counts[mood.id] || 0;
      const percentage =
        totalLogs > 0 ? Math.round((count / totalLogs) * 100) : 0;
      return {
        ...mood,
        count,
        percentage,
      };
    });
  }, [sessions, totalLogs]);

  // Compute Primary Mood
  const primaryMood = useMemo(() => {
    if (sessions.length === 0) return { label: 'None', percentage: 0 };
    const sorted = [...moodDistribution].sort((a, b) => b.count - a.count);
    return {
      label: sorted[0]?.label || 'Thoughtful',
      percentage: sorted[0]?.percentage || 0,
    };
  }, [moodDistribution, sessions]);

  // Compute Recurring Tags
  const recurringTags = useMemo(() => {
    const counts: Record<string, number> = {};
    sessions.forEach((s) => {
      s.tags?.forEach((t) => {
        counts[t] = (counts[t] || 0) + 1;
      });
    });

    return Object.entries(counts)
      .map(([tag, count]) => ({ tag, count }))
      .sort((a, b) => b.count - a.count);
  }, [sessions]);

  const topTheme = recurringTags[0]?.tag || '#mindfulness';

  const handleGenerateReview = async (type: 'weekly' | 'monthly') => {
    setIsGeneratingReview(true);
    try {
      const token = await getIdToken();
      const res = await fetch('/api/insights/review', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token || (user?.isDemo ? 'demo-jwt-token-for-' + user.uid : 'demo-jwt-token')}`,
        },
        body: JSON.stringify({ type }),
      });

      if (res.ok) {
        const data = await res.json();
        setActiveReview(data.review);
      }
    } catch (err) {
      console.error('Failed to generate review:', err);
    } finally {
      setIsGeneratingReview(false);
    }
  };

  return (
    <div id="insights-review-container" className="space-y-5 pb-16">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
        <div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-zinc-900 dark:text-zinc-100">
            Insights & Review
          </h1>
          <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            Synthesized cognitive trends, emotional states, and review reports
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            id="generate-weekly-review-btn"
            onClick={() => handleGenerateReview('weekly')}
            disabled={isGeneratingReview}
            className="flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-white dark:bg-zinc-800/90 border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-200 text-xs font-semibold hover:bg-zinc-50 dark:hover:bg-zinc-700 transition cursor-pointer shadow-2xs disabled:opacity-50"
          >
            {isGeneratingReview ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Sparkles className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
            )}
            <span>Weekly Review</span>
          </button>

          <button
            id="generate-monthly-synthesis-btn"
            onClick={() => handleGenerateReview('monthly')}
            disabled={isGeneratingReview}
            className="flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-xs transition cursor-pointer disabled:opacity-50"
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Monthly Synthesis</span>
          </button>
        </div>
      </div>

      {/* 3 Top Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <div className="p-4 rounded-xl bg-white dark:bg-[#111622] border border-zinc-200/90 dark:border-zinc-800/80 shadow-2xs">
          <div className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
            LucidLog Volume
          </div>
          <div className="text-2xl font-serif font-bold text-zinc-900 dark:text-zinc-100 mt-1.5">
            {totalLogs} entries
          </div>
          <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-1">
            Total recorded LucidLogs
          </p>
        </div>

        <div className="p-4 rounded-xl bg-white dark:bg-[#111622] border border-zinc-200/90 dark:border-zinc-800/80 shadow-2xs">
          <div className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
            Top Cognitive Theme
          </div>
          <div className="text-2xl font-serif font-bold text-indigo-600 dark:text-indigo-400 mt-1.5 truncate">
            {topTheme}
          </div>
          <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-1">
            Most frequent recurring tag
          </p>
        </div>

        <div className="p-4 rounded-xl bg-white dark:bg-[#111622] border border-zinc-200/90 dark:border-zinc-800/80 shadow-2xs">
          <div className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
            Primary State
          </div>
          <div className="text-2xl font-serif font-bold text-emerald-600 dark:text-emerald-400 mt-1.5">
            {primaryMood.label}
          </div>
          <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-1">
            {primaryMood.percentage}% of entries
          </p>
        </div>
      </div>

      {/* 2 Main Panels: Mood Distribution & Recurring Concepts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Mood Distribution Panel (7 cols) */}
        <div className="lg:col-span-7 p-5 rounded-xl bg-white dark:bg-[#111622] border border-zinc-200/90 dark:border-zinc-800/80 shadow-2xs space-y-3.5">
          <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-2.5">
            <h3 className="font-semibold text-sm text-zinc-900 dark:text-zinc-100">
              Cognitive State Distribution
            </h3>
            <Smile className="w-4 h-4 text-zinc-400" />
          </div>

          <div className="space-y-2.5 pt-1">
            {moodDistribution.map((item) => (
              <div key={item.id} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span>{item.emoji}</span>
                    <span className="font-medium text-zinc-700 dark:text-zinc-300">
                      {item.label}
                    </span>
                  </div>
                  <span className="font-mono text-[11px] text-zinc-400">
                    {item.percentage}% ({item.count})
                  </span>
                </div>

                <div className="w-full h-1.5 rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
                  <div
                    className="h-full bg-indigo-600 dark:bg-indigo-500 rounded-full transition-all duration-500"
                    style={{ width: `${item.percentage}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recurring Concepts & Tags Panel (5 cols) */}
        <div className="lg:col-span-5 p-5 rounded-xl bg-white dark:bg-[#111622] border border-zinc-200/90 dark:border-zinc-800/80 shadow-2xs space-y-3.5">
          <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-2.5">
            <h3 className="font-semibold text-sm text-zinc-900 dark:text-zinc-100">
              Extracted Topics & Concepts
            </h3>
            <Tag className="w-4 h-4 text-zinc-400" />
          </div>

          <div className="flex flex-wrap gap-1.5 pt-1">
            {recurringTags.length === 0 ? (
              <p className="text-xs text-zinc-400">No tags extracted yet.</p>
            ) : (
              recurringTags.map(({ tag, count }) => (
                <button
                  key={tag}
                  onClick={() => onSelectTagFilter(tag)}
                  className="flex items-center gap-1 px-2.5 py-1 rounded-md bg-zinc-100 dark:bg-zinc-800 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 text-zinc-700 dark:text-zinc-300 hover:text-indigo-700 dark:hover:text-indigo-300 text-xs font-medium transition cursor-pointer"
                >
                  <span>{tag}</span>
                  <span className="text-[10px] opacity-70 font-mono">({count})</span>
                </button>
              ))
            )}
          </div>

          <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800/60">
            <p className="text-[11px] text-zinc-400 dark:text-zinc-500 leading-relaxed">
              Click any topic to filter LucidLogs in your archive.
            </p>
          </div>
        </div>
      </div>

      {/* Review Synthesis Modal */}
      {activeReview && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="w-full max-w-xl max-h-[85vh] bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-6 shadow-2xl space-y-4 overflow-y-auto animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-100 dark:border-zinc-800">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-serif font-bold text-lg text-zinc-900 dark:text-zinc-100">
                    {activeReview.title}
                  </h3>
                  <p className="text-xs text-zinc-400">{activeReview.periodLabel}</p>
                </div>
              </div>

              <button
                onClick={() => setActiveReview(null)}
                className="p-1 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <h4 className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                  Mindset Synthesis
                </h4>
                <p className="text-xs sm:text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed mt-1">
                  {activeReview.summaryText}
                </p>
              </div>

              {activeReview.keyEpiphanies && activeReview.keyEpiphanies.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                    Key Epiphanies
                  </h4>
                  <div className="space-y-1.5">
                    {activeReview.keyEpiphanies.map((epiphany, idx) => (
                      <div
                        key={idx}
                        className="p-2.5 rounded-lg bg-zinc-50 dark:bg-zinc-800/60 text-xs text-zinc-700 dark:text-zinc-300 flex items-start gap-2"
                      >
                        <Lightbulb className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                        <span>{epiphany}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="pt-2">
              <button
                onClick={() => setActiveReview(null)}
                className="w-full h-9 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs transition cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
