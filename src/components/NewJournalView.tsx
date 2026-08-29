import React, { useState, useEffect } from 'react';
import {
  Star,
  Pin,
  Archive,
  Save,
  Sparkles,
  Check,
  Plus,
  X,
  ArrowLeft,
  Loader2,
  Lightbulb,
  CheckCircle2,
} from 'lucide-react';
import { JournalSession, MoodType } from '../types/journal';
import { MOOD_OPTIONS } from '../data/reflectionBlueprints';
import { useAuth } from '../context/AuthContext';

interface NewJournalViewProps {
  sessionToEdit?: JournalSession | null;
  initialPrompt?: string;
  onSaveSession: (session: Partial<JournalSession>) => Promise<void>;
  onBack: () => void;
  onSelectTab: (tab: any) => void;
}

export const NewJournalView: React.FC<NewJournalViewProps> = ({
  sessionToEdit,
  initialPrompt,
  onSaveSession,
  onBack,
  onSelectTab,
}) => {
  const { user } = useAuth();

  const [id, setId] = useState<string>(sessionToEdit?.id || 'sess_' + Date.now());
  const [title, setTitle] = useState<string>(sessionToEdit?.title || '');
  const [content, setContent] = useState<string>(
    sessionToEdit?.content || (initialPrompt ? `${initialPrompt}\n\n` : '')
  );
  const [selectedMood, setSelectedMood] = useState<MoodType>(
    sessionToEdit?.mood || 'thoughtful'
  );
  const [isFavorite, setIsFavorite] = useState<boolean>(
    sessionToEdit?.isFavorite || false
  );
  const [isPinned, setIsPinned] = useState<boolean>(
    sessionToEdit?.isPinned || false
  );
  const [isArchived, setIsArchived] = useState<boolean>(
    sessionToEdit?.isArchived || false
  );
  const [tags, setTags] = useState<string[]>(
    sessionToEdit?.tags || ['#mindfulness', '#clarity']
  );
  const [newTagInput, setNewTagInput] = useState<string>('');
  const [showTagInput, setShowTagInput] = useState<boolean>(false);

  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saved' | 'saving'>(
    sessionToEdit ? 'saved' : 'idle'
  );
  const [isSynthesizing, setIsSynthesizing] = useState<boolean>(false);
  const [aiSynthesis, setAiSynthesis] = useState<{
    summary?: string;
    coreInsight?: string;
    actionItem?: string;
    blindSpots?: string[];
  } | null>(
    sessionToEdit?.summary
      ? {
          summary: sessionToEdit.summary,
          coreInsight: sessionToEdit.coreInsight,
          actionItem: sessionToEdit.actionItem,
          blindSpots: sessionToEdit.blindSpots,
        }
      : null
  );

  // Live word and char calculation
  const trimmed = content.trim();
  const wordCount = trimmed ? trimmed.split(/\s+/).filter(Boolean).length : 0;
  const charCount = content.length;

  useEffect(() => {
    if (sessionToEdit) {
      setId(sessionToEdit.id);
      setTitle(sessionToEdit.title);
      setContent(sessionToEdit.content || '');
      setSelectedMood(sessionToEdit.mood || 'thoughtful');
      setIsFavorite(Boolean(sessionToEdit.isFavorite));
      setIsPinned(Boolean(sessionToEdit.isPinned));
      setIsArchived(Boolean(sessionToEdit.isArchived));
      setTags(sessionToEdit.tags || []);
      if (sessionToEdit.summary) {
        setAiSynthesis({
          summary: sessionToEdit.summary,
          coreInsight: sessionToEdit.coreInsight,
          actionItem: sessionToEdit.actionItem,
          blindSpots: sessionToEdit.blindSpots,
        });
      }
    }
  }, [sessionToEdit]);

  const handleAddTag = () => {
    if (!newTagInput.trim()) return;
    let formatted = newTagInput.trim().toLowerCase();
    if (!formatted.startsWith('#')) formatted = '#' + formatted;
    if (!tags.includes(formatted)) {
      setTags([...tags, formatted]);
    }
    setNewTagInput('');
    setShowTagInput(false);
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter((t) => t !== tagToRemove));
  };

  const handleSynthesizeWithGemini = async () => {
    if (!content.trim()) return;
    setIsSynthesizing(true);
    try {
      const res = await fetch('/api/synthesize', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user?.isDemo ? 'demo-jwt-token-for-' + user.uid : 'demo-jwt-token'}`,
        },
        body: JSON.stringify({
          content,
          title: title || 'LucidLog Entry',
          mood: selectedMood,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setAiSynthesis({
          summary: data.summary,
          coreInsight: data.coreInsight,
          actionItem: data.actionItem,
          blindSpots: data.blindSpots,
        });
        if (data.tags && Array.isArray(data.tags)) {
          const merged = Array.from(new Set([...tags, ...data.tags]));
          setTags(merged);
        }
      }
    } catch (err) {
      console.error('Synthesis error:', err);
    } finally {
      setIsSynthesizing(false);
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    setSaveStatus('saving');
    try {
      const finalTitle =
        title.trim() ||
        'LucidLog on ' +
          new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      await onSaveSession({
        id,
        title: finalTitle,
        content,
        mood: selectedMood,
        tags,
        wordCount,
        charCount,
        isFavorite,
        isPinned,
        isArchived,
        status: isArchived ? 'archived' : 'active',
        summary: aiSynthesis?.summary,
        coreInsight: aiSynthesis?.coreInsight,
        actionItem: aiSynthesis?.actionItem,
        blindSpots: aiSynthesis?.blindSpots,
        updatedAt: Date.now(),
      });
      setSaveStatus('saved');
    } catch (err) {
      console.error('Failed to save session:', err);
      setSaveStatus('idle');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div id="new-journal-container" className="space-y-5 pb-16">
      {/* Top Navigation & Action Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
        <button
          id="new-journal-back-btn"
          onClick={onBack}
          className="flex items-center gap-1.5 text-xs font-semibold text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200 transition cursor-pointer self-start"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Archive</span>
        </button>

        {/* Right Tools: Status, Star, Pin, Archive, Synthesize, Save */}
        <div className="flex flex-wrap items-center gap-2">
          {saveStatus === 'saved' && (
            <span className="flex items-center gap-1 text-xs font-medium text-emerald-600 dark:text-emerald-400 px-2 py-1 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200/60 dark:border-emerald-800/40 rounded-lg">
              <Check className="w-3.5 h-3.5" />
              <span>Saved</span>
            </span>
          )}

          <button
            id="journal-toggle-favorite-btn"
            onClick={() => setIsFavorite(!isFavorite)}
            title={isFavorite ? 'Remove from favorites' : 'Mark as favorite'}
            className={`w-9 h-9 flex items-center justify-center rounded-lg border transition cursor-pointer ${
              isFavorite
                ? 'bg-amber-50 dark:bg-amber-950/30 border-amber-300 dark:border-amber-700/60 text-amber-600 dark:text-amber-400'
                : 'bg-white dark:bg-zinc-800/80 border-zinc-200 dark:border-zinc-700 text-zinc-400 dark:text-zinc-400 hover:text-amber-500'
            }`}
          >
            <Star className={`w-4 h-4 ${isFavorite ? 'fill-amber-500' : ''}`} />
          </button>

          <button
            id="journal-toggle-pin-btn"
            onClick={() => setIsPinned(!isPinned)}
            title={isPinned ? 'Unpin LucidLog' : 'Pin to top'}
            className={`w-9 h-9 flex items-center justify-center rounded-lg border transition cursor-pointer ${
              isPinned
                ? 'bg-indigo-50 dark:bg-indigo-950/30 border-indigo-300 dark:border-indigo-700/60 text-indigo-600 dark:text-indigo-400'
                : 'bg-white dark:bg-zinc-800/80 border-zinc-200 dark:border-zinc-700 text-zinc-400 dark:text-zinc-400 hover:text-indigo-500'
            }`}
          >
            <Pin className={`w-4 h-4 ${isPinned ? 'fill-indigo-500' : ''}`} />
          </button>

          <button
            id="journal-toggle-archive-btn"
            onClick={() => setIsArchived(!isArchived)}
            title={isArchived ? 'Unarchive' : 'Archive'}
            className={`w-9 h-9 flex items-center justify-center rounded-lg border transition cursor-pointer ${
              isArchived
                ? 'bg-purple-50 dark:bg-purple-950/30 border-purple-300 dark:border-purple-700/60 text-purple-600 dark:text-purple-400'
                : 'bg-white dark:bg-zinc-800/80 border-zinc-200 dark:border-zinc-700 text-zinc-400 dark:text-zinc-400 hover:text-purple-500'
            }`}
          >
            <Archive className="w-4 h-4" />
          </button>

          <button
            id="journal-synthesize-gemini-btn"
            onClick={handleSynthesizeWithGemini}
            disabled={isSynthesizing || !content.trim()}
            className="flex items-center gap-1.5 h-9 px-3 rounded-lg bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200/80 dark:border-indigo-800/60 text-indigo-700 dark:text-indigo-300 text-xs font-semibold hover:bg-indigo-100 dark:hover:bg-indigo-900/50 transition disabled:opacity-40 cursor-pointer"
          >
            {isSynthesizing ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Sparkles className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
            )}
            <span>Synthesize with Gemini</span>
          </button>

          <button
            id="journal-save-primary-btn"
            onClick={handleSave}
            disabled={isSaving}
            className="flex items-center gap-1.5 h-9 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition shadow-xs cursor-pointer disabled:opacity-60"
          >
            {isSaving ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Save className="w-3.5 h-3.5" />
            )}
            <span>Save</span>
          </button>
        </div>
      </div>

      {/* Main Document Paper Container */}
      <div className="p-6 sm:p-8 rounded-2xl bg-white dark:bg-[#111622] border border-zinc-200/90 dark:border-zinc-800/80 shadow-xs space-y-5">
        {/* Title Input */}
        <div>
          <input
            id="journal-title-input"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Title your LucidLog entry..."
            className="w-full text-2xl sm:text-3xl font-serif font-bold text-zinc-900 dark:text-zinc-100 placeholder-zinc-300 dark:placeholder-zinc-600 bg-transparent border-b border-transparent hover:border-zinc-200 dark:hover:border-zinc-800 focus:border-indigo-500 focus:outline-hidden transition pb-1"
          />
        </div>

        {/* Mood Selector Chips Bar */}
        <div className="space-y-2">
          <div className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
            Cognitive State & Mood
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {MOOD_OPTIONS.map((mood) => {
              const isSelected = selectedMood === mood.id;
              return (
                <button
                  key={mood.id}
                  id={`mood-chip-${mood.id}`}
                  onClick={() => setSelectedMood(mood.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer border ${
                    isSelected
                      ? 'bg-indigo-50 dark:bg-indigo-950/60 border-indigo-300 dark:border-indigo-700/60 text-indigo-700 dark:text-indigo-300 font-semibold'
                      : 'bg-zinc-50 dark:bg-zinc-800/50 border-zinc-200/80 dark:border-zinc-700/60 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                  }`}
                >
                  <span>{mood.emoji}</span>
                  <span>{mood.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Words, Chars & Tag Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 pb-2 border-y border-zinc-100 dark:border-zinc-800 text-xs text-zinc-500 dark:text-zinc-400">
          <div className="font-mono text-[11px]">
            {wordCount} words • {charCount} characters
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {tags.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 text-xs font-medium"
              >
                <span>{tag}</span>
                <button
                  onClick={() => handleRemoveTag(tag)}
                  className="hover:text-red-500 cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}

            {showTagInput ? (
              <div className="inline-flex items-center gap-1">
                <input
                  id="add-tag-text-input"
                  type="text"
                  value={newTagInput}
                  onChange={(e) => setNewTagInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAddTag()}
                  placeholder="#tag"
                  autoFocus
                  className="w-24 px-2 py-0.5 text-xs bg-white dark:bg-zinc-800 border border-indigo-400 rounded-md focus:outline-hidden"
                />
                <button
                  onClick={handleAddTag}
                  className="p-1 text-emerald-600 hover:text-emerald-700 cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => setShowTagInput(false)}
                  className="p-1 text-zinc-400 hover:text-zinc-600 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <button
                id="show-add-tag-input-btn"
                onClick={() => setShowTagInput(true)}
                className="flex items-center gap-1 px-2 py-0.5 rounded-md border border-dashed border-zinc-300 dark:border-zinc-700 text-zinc-500 dark:text-zinc-400 hover:border-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 transition cursor-pointer text-xs"
              >
                <Plus className="w-3 h-3" />
                <span>add tag</span>
              </button>
            )}
          </div>
        </div>

        {/* Textarea Canvas */}
        <div>
          <textarea
            id="journal-content-textarea"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={14}
            placeholder="Write freely without judgment — capture thoughts, epiphanies, dilemmas, or strategic intentions..."
            className="w-full text-sm sm:text-base leading-relaxed text-zinc-800 dark:text-zinc-200 placeholder-zinc-300 dark:placeholder-zinc-600 bg-transparent border-none focus:outline-hidden resize-none font-sans"
          />
        </div>

        {/* AI Synthesis Box if available */}
        {aiSynthesis?.summary && (
          <div
            id="journal-ai-synthesis-box"
            className="p-4 sm:p-5 rounded-xl bg-indigo-50/70 dark:bg-indigo-950/20 border border-indigo-200/80 dark:border-indigo-800/40 space-y-3 animate-in fade-in duration-200"
          >
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-900 dark:text-indigo-300">
                Cognitive Synthesis (Gemini)
              </span>
            </div>

            <p className="text-xs sm:text-sm text-zinc-800 dark:text-zinc-200 leading-relaxed font-medium">
              {aiSynthesis.summary}
            </p>

            {aiSynthesis.coreInsight && (
              <div className="p-3 rounded-lg bg-white/90 dark:bg-zinc-800/90 border border-indigo-200/60 dark:border-indigo-800/30 text-xs text-zinc-800 dark:text-zinc-200 flex items-start gap-2">
                <Lightbulb className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-zinc-900 dark:text-zinc-100">Core Insight: </span>
                  <span>{aiSynthesis.coreInsight}</span>
                </div>
              </div>
            )}

            {aiSynthesis.actionItem && (
              <div className="p-3 rounded-lg bg-white/90 dark:bg-zinc-800/90 border border-emerald-200/60 dark:border-emerald-800/30 text-xs text-zinc-800 dark:text-zinc-200 flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-emerald-800 dark:text-emerald-300">Action Item: </span>
                  <span>{aiSynthesis.actionItem}</span>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
