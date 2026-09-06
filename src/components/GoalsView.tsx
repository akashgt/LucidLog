import React, { useState } from 'react';
import {
  Target,
  Plus,
  CheckCircle2,
  Circle,
  Trash2,
  X,
  CheckSquare,
  Square,
  Sparkles,
  Loader2,
} from 'lucide-react';
import { GoalItem, GoalMilestone } from '../types/journal';

interface GoalsViewProps {
  goals: GoalItem[];
  onCreateGoal: (goal: Partial<GoalItem>) => Promise<void>;
  onToggleMilestone: (goalId: string, milestoneId: string) => Promise<void>;
  onDeleteGoal: (goalId: string) => Promise<void>;
}

export const GoalsView: React.FC<GoalsViewProps> = ({
  goals,
  onCreateGoal,
  onToggleMilestone,
  onDeleteGoal,
}) => {
  const [activeTab, setActiveTab] = useState<'in_progress' | 'completed' | 'all'>('in_progress');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);

  // New goal form state
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [milestoneInputs, setMilestoneInputs] = useState<string[]>(['', '']);

  const inProgressGoals = goals.filter((g) => g.status === 'in_progress');
  const completedGoals = goals.filter((g) => g.status === 'completed');

  const filteredGoals =
    activeTab === 'in_progress'
      ? inProgressGoals
      : activeTab === 'completed'
      ? completedGoals
      : goals;

  const handleAddMilestoneInput = () => {
    setMilestoneInputs([...milestoneInputs, '']);
  };

  const handleUpdateMilestoneInput = (index: number, val: string) => {
    const next = [...milestoneInputs];
    next[index] = val;
    setMilestoneInputs(next);
  };

  const handleRemoveMilestoneInput = (index: number) => {
    setMilestoneInputs(milestoneInputs.filter((_, i) => i !== index));
  };

  const handleSaveGoal = async () => {
    if (!newTitle.trim()) return;

    setIsSubmitting(true);
    try {
      const milestones: GoalMilestone[] = milestoneInputs
        .filter((m) => m.trim())
        .map((text, idx) => ({
          id: `m_${Date.now()}_${idx}`,
          text: text.trim(),
          completed: false,
        }));

      await onCreateGoal({
        title: newTitle.trim(),
        description: newDesc.trim(),
        status: 'in_progress',
        milestones,
      });

      setNewTitle('');
      setNewDesc('');
      setMilestoneInputs(['', '']);
      setShowCreateModal(false);
      setActiveTab('in_progress');
      setFeedbackMsg('New goal successfully created and displayed!');
      setTimeout(() => setFeedbackMsg(null), 4000);
    } catch (err) {
      console.error('Failed to create goal:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div id="goals-view-container" className="space-y-5 pb-16">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
        <div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-zinc-900 dark:text-zinc-100">
            Goals & Action Items
          </h1>
          <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            Convert LucidLog entries into measurable outcomes and track milestones
          </p>
        </div>

        <button
          id="new-goal-btn"
          onClick={() => setShowCreateModal(true)}
          className="flex items-center gap-1.5 h-9 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-xs transition cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>New Goal</span>
        </button>
      </div>

      {/* Optional Feedback Alert */}
      {feedbackMsg && (
        <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs flex items-center justify-between animate-in fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>{feedbackMsg}</span>
          </div>
          <button
            onClick={() => setFeedbackMsg(null)}
            className="text-emerald-600 dark:text-emerald-400 hover:text-emerald-900 dark:hover:text-emerald-100"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 border-b border-zinc-200/80 dark:border-zinc-800/80 pb-3">
        <button
          id="goals-filter-in-progress"
          onClick={() => setActiveTab('in_progress')}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
            activeTab === 'in_progress'
              ? 'bg-indigo-600 text-white shadow-2xs'
              : 'bg-zinc-100 dark:bg-zinc-800/80 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-700'
          }`}
        >
          In Progress ({inProgressGoals.length})
        </button>

        <button
          id="goals-filter-completed"
          onClick={() => setActiveTab('completed')}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
            activeTab === 'completed'
              ? 'bg-indigo-600 text-white shadow-2xs'
              : 'bg-zinc-100 dark:bg-zinc-800/80 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-700'
          }`}
        >
          Completed ({completedGoals.length})
        </button>

        <button
          id="goals-filter-all"
          onClick={() => setActiveTab('all')}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
            activeTab === 'all'
              ? 'bg-indigo-600 text-white shadow-2xs'
              : 'bg-zinc-100 dark:bg-zinc-800/80 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-700'
          }`}
        >
          All Goals ({goals.length})
        </button>
      </div>

      {/* Goals Cards List */}
      <div className="space-y-3.5">
        {filteredGoals.length === 0 ? (
          <div className="p-10 text-center rounded-2xl bg-white dark:bg-[#111622] border border-zinc-200/90 dark:border-zinc-800/80 space-y-3">
            <p className="text-base font-serif font-semibold text-zinc-800 dark:text-zinc-200">
              No goals in this category
            </p>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Extract high-leverage outcomes from your LucidLogs and track your execution.
            </p>
            <button
              onClick={() => setShowCreateModal(true)}
              className="mt-2 inline-flex items-center gap-2 h-9 px-4 rounded-lg bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 transition cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Create Your First Goal</span>
            </button>
          </div>
        ) : (
          filteredGoals.map((goal) => {
            const completedCount = goal.milestones.filter((m) => m.completed).length;
            const totalCount = goal.milestones.length;
            const percentage =
              totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

            return (
              <div
                key={goal.id}
                id={`goal-card-${goal.id}`}
                className="p-5 rounded-xl bg-white dark:bg-[#111622] border border-zinc-200/90 dark:border-zinc-800/80 shadow-2xs space-y-4"
              >
                {/* Header Row: Badge & Title */}
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1 flex-1">
                    <span
                      className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md ${
                        goal.status === 'completed'
                          ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300'
                          : 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300'
                      }`}
                    >
                      {goal.status === 'completed' ? 'Completed' : 'In Progress'}
                    </span>

                    <h2 className="text-lg font-serif font-bold text-zinc-900 dark:text-zinc-100">
                      {goal.title}
                    </h2>

                    {goal.description && (
                      <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                        {goal.description}
                      </p>
                    )}
                  </div>

                  <button
                    onClick={() => onDeleteGoal(goal.id)}
                    title="Delete Goal"
                    className="p-1.5 text-zinc-400 hover:text-red-500 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 transition cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {/* Progress Bar */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs text-zinc-600 dark:text-zinc-400 font-medium">
                    <span>
                      Milestones Done: {completedCount}/{totalCount} ({percentage}%)
                    </span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
                    <div
                      className="h-full bg-indigo-600 dark:bg-indigo-500 rounded-full transition-all duration-300"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>

                {/* Milestones Checklist */}
                <div className="space-y-1.5 pt-1 border-t border-zinc-100 dark:border-zinc-800">
                  {goal.milestones.map((m) => (
                    <button
                      key={m.id}
                      onClick={() => onToggleMilestone(goal.id, m.id)}
                      className={`w-full text-left p-2.5 rounded-lg border transition cursor-pointer flex items-center gap-2.5 ${
                        m.completed
                          ? 'bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-200/60 dark:border-emerald-800/30 text-zinc-400 dark:text-zinc-500 line-through'
                          : 'bg-zinc-50/70 dark:bg-zinc-800/50 border-zinc-200/70 dark:border-zinc-700/60 text-zinc-800 dark:text-zinc-200 hover:border-indigo-400'
                      }`}
                    >
                      {m.completed ? (
                        <CheckSquare className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      ) : (
                        <Square className="w-4 h-4 text-zinc-400 shrink-0" />
                      )}
                      <span className="text-xs font-medium">{m.text}</span>
                    </button>
                  ))}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Create Goal Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="w-full max-w-lg bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-100 dark:border-zinc-800">
              <h3 className="font-serif font-bold text-lg text-zinc-900 dark:text-zinc-100">
                Create Action Goal
              </h3>
              <button
                onClick={() => setShowCreateModal(false)}
                className="p-1 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3.5">
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block mb-1">
                  Goal Title
                </label>
                <input
                  id="create-goal-title-input"
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Establish a Consistent Morning Deep Work Routine"
                  className="w-full h-9 px-3 text-xs sm:text-sm bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg text-zinc-900 dark:text-zinc-100 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block mb-1">
                  Strategy / Purpose
                </label>
                <textarea
                  id="create-goal-desc-input"
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  rows={2}
                  placeholder="What is the core reason and approach for this goal?"
                  className="w-full p-2.5 text-xs bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg text-zinc-900 dark:text-zinc-100 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 resize-none"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block">
                  Actionable Milestones
                </label>
                {milestoneInputs.map((input, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={input}
                      onChange={(e) => handleUpdateMilestoneInput(idx, e.target.value)}
                      placeholder={`Milestone ${idx + 1}`}
                      className="flex-1 h-8 px-3 text-xs bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg text-zinc-900 dark:text-zinc-100 focus:outline-hidden"
                    />
                    {milestoneInputs.length > 1 && (
                      <button
                        onClick={() => handleRemoveMilestoneInput(idx)}
                        className="p-1 text-zinc-400 hover:text-red-500 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                ))}

                <button
                  onClick={handleAddMilestoneInput}
                  className="text-xs text-indigo-600 dark:text-indigo-400 font-semibold hover:underline cursor-pointer pt-0.5 flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add another milestone</span>
                </button>
              </div>
            </div>

            <div className="pt-2 flex items-center justify-end gap-2">
              <button
                onClick={() => setShowCreateModal(false)}
                className="h-9 px-4 rounded-lg text-xs font-semibold text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                id="save-new-goal-btn"
                onClick={handleSaveGoal}
                disabled={!newTitle.trim() || isSubmitting}
                className="flex items-center gap-1.5 h-9 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition cursor-pointer disabled:opacity-50"
              >
                {isSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>{isSubmitting ? 'Saving...' : 'Save Goal'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
