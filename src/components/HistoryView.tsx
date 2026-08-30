import React, { useState } from 'react';
import {
  Search,
  PenSquare,
  Star,
  Pin,
  Trash2,
  Edit3,
  Calendar,
  Sparkles,
  FileDown,
  ChevronDown,
  CheckSquare,
  Square,
  Archive,
  AlertTriangle,
  X,
} from 'lucide-react';
import { JournalSession } from '../types/journal';
import { MOOD_OPTIONS } from '../data/reflectionBlueprints';

interface HistoryViewProps {
  sessions: JournalSession[];
  onOpenSession: (session: JournalSession) => void;
  onNewLog: () => void;
  onToggleFavorite: (id: string) => void;
  onTogglePin: (id: string) => void;
  onDeleteSession: (id: string) => void;
  onDeleteMultipleSessions?: (ids: string[]) => void;
  onExportAll: (format: 'json' | 'markdown') => void;
  onSelectTab: (tab: any) => void;
}

export const HistoryView: React.FC<HistoryViewProps> = ({
  sessions,
  onOpenSession,
  onNewLog,
  onToggleFavorite,
  onTogglePin,
  onDeleteSession,
  onDeleteMultipleSessions,
  onExportAll,
  onSelectTab,
}) => {
  const [search, setSearch] = useState('');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [activeFilterTab, setActiveFilterTab] = useState<
    'all' | 'favorites' | 'pinned' | 'archived'
  >('all');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'words'>('newest');
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [sessionPendingDelete, setSessionPendingDelete] = useState<JournalSession | null>(null);
  const [isBulkDeleting, setIsBulkDeleting] = useState(false);
  const [showBulkDeleteModal, setShowBulkDeleteModal] = useState(false);

  // Collect all unique tags
  const allTagsWithCount = React.useMemo(() => {
    const tagMap: { [tag: string]: number } = {};
    sessions.forEach((s) => {
      s.tags?.forEach((t) => {
        tagMap[t] = (tagMap[t] || 0) + 1;
      });
    });
    return Object.entries(tagMap).map(([tag, count]) => ({ tag, count }));
  }, [sessions]);

  // Counts for tabs
  const activeCount = sessions.filter((s) => !s.isArchived).length;
  const favoritesCount = sessions.filter((s) => s.isFavorite && !s.isArchived).length;
  const pinnedCount = sessions.filter((s) => s.isPinned && !s.isArchived).length;
  const archivedCount = sessions.filter((s) => s.isArchived).length;

  // Filtered & Sorted Sessions
  const filteredSessions = sessions
    .filter((session) => {
      // Filter by active tab
      if (activeFilterTab === 'all' && session.isArchived) return false;
      if (activeFilterTab === 'favorites' && (!session.isFavorite || session.isArchived))
        return false;
      if (activeFilterTab === 'pinned' && (!session.isPinned || session.isArchived))
        return false;
      if (activeFilterTab === 'archived' && !session.isArchived) return false;

      // Filter by tag
      if (selectedTag && !session.tags?.includes(selectedTag)) return false;

      // Filter by search query
      if (search.trim()) {
        const q = search.toLowerCase();
        const inTitle = session.title?.toLowerCase().includes(q);
        const inContent = session.content?.toLowerCase().includes(q);
        const inSummary = session.summary?.toLowerCase().includes(q);
        const inTags = session.tags?.some((t) => t.toLowerCase().includes(q));
        return inTitle || inContent || inSummary || inTags;
      }
      return true;
    })
    .sort((a, b) => {
      if (sortBy === 'newest') return (b.createdAt || 0) - (a.createdAt || 0);
      if (sortBy === 'oldest') return (a.createdAt || 0) - (b.createdAt || 0);
      if (sortBy === 'words') return (b.wordCount || 0) - (a.wordCount || 0);
      return 0;
    });

  const handleToggleSelectAll = () => {
    if (selectedIds.length === filteredSessions.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredSessions.map((s) => s.id));
    }
  };

  const handleToggleSelect = (id: string) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter((i) => i !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  const handleConfirmSingleDelete = () => {
    if (!sessionPendingDelete) return;
    onDeleteSession(sessionPendingDelete.id);
    setSelectedIds((prev) => prev.filter((id) => id !== sessionPendingDelete.id));
    setSessionPendingDelete(null);
  };

  const handleConfirmBulkDelete = () => {
    if (selectedIds.length === 0) return;
    if (onDeleteMultipleSessions) {
      onDeleteMultipleSessions(selectedIds);
    } else {
      selectedIds.forEach((id) => onDeleteSession(id));
    }
    setSelectedIds([]);
    setShowBulkDeleteModal(false);
  };

  const formatDate = (timestamp: number | string) => {
    const d = new Date(Number(timestamp) || Date.now());
    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <div id="history-view-container" className="space-y-5 pb-16">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
        <div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-zinc-900 dark:text-zinc-100">
            LucidLog Archive
          </h1>
          <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            Review your LucidLog entries, search recurring concepts, and track cognitive evolution
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {/* Export Dropdown */}
          <div className="relative">
            <button
              id="export-options-btn"
              onClick={() => setShowExportMenu(!showExportMenu)}
              className="flex items-center gap-1.5 h-9 px-3 rounded-lg bg-white dark:bg-zinc-800/90 border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-200 text-xs font-semibold hover:bg-zinc-50 dark:hover:bg-zinc-700 transition cursor-pointer shadow-2xs"
            >
              <FileDown className="w-3.5 h-3.5" />
              <span>Export</span>
              <ChevronDown className="w-3 h-3 text-zinc-400" />
            </button>

            {showExportMenu && (
              <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-lg p-1.5 z-40 animate-in fade-in zoom-in-95">
                <button
                  onClick={() => {
                    onExportAll('markdown');
                    setShowExportMenu(false);
                  }}
                  className="w-full text-left px-3 py-2 rounded-lg text-xs text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition cursor-pointer flex items-center justify-between"
                >
                  <span>Export Markdown (.md)</span>
                </button>
                <button
                  onClick={() => {
                    onExportAll('json');
                    setShowExportMenu(false);
                  }}
                  className="w-full text-left px-3 py-2 rounded-lg text-xs text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition cursor-pointer flex items-center justify-between"
                >
                  <span>Export JSON Archive</span>
                </button>
              </div>
            )}
          </div>

          <button
            id="history-new-log-btn"
            onClick={onNewLog}
            className="flex items-center gap-2 h-9 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-xs transition cursor-pointer"
          >
            <PenSquare className="w-3.5 h-3.5" />
            <span>New LucidLog</span>
          </button>
        </div>
      </div>

      {/* Search & Sort Row */}
      <div className="flex flex-col sm:flex-row items-center gap-3">
        <div className="relative w-full flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
          <input
            id="history-search-input"
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search LucidLogs, insights, tags, or concepts..."
            className="w-full h-10 pl-9 pr-4 text-xs sm:text-sm bg-white dark:bg-[#111622] border border-zinc-200/90 dark:border-zinc-800/80 rounded-lg text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition"
          />
        </div>

        <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
          <span className="text-xs text-zinc-500 dark:text-zinc-400 font-medium">Sort:</span>
          <select
            id="history-sort-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="h-10 text-xs bg-white dark:bg-[#111622] border border-zinc-200/90 dark:border-zinc-800/80 rounded-lg px-3 text-zinc-800 dark:text-zinc-200 focus:outline-hidden cursor-pointer"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="words">Most Words</option>
          </select>
        </div>
      </div>

      {/* Filter Tabs: All, Favorites, Pinned, Archived */}
      <div className="flex flex-wrap items-center gap-2 border-b border-zinc-200/80 dark:border-zinc-800/80 pb-3">
        <button
          id="filter-tab-all"
          onClick={() => setActiveFilterTab('all')}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
            activeFilterTab === 'all'
              ? 'bg-indigo-600 text-white shadow-2xs'
              : 'bg-zinc-100 dark:bg-zinc-800/80 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-700'
          }`}
        >
          All Active ({activeCount})
        </button>

        <button
          id="filter-tab-favorites"
          onClick={() => setActiveFilterTab('favorites')}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer flex items-center gap-1.5 ${
            activeFilterTab === 'favorites'
              ? 'bg-indigo-600 text-white shadow-2xs'
              : 'bg-zinc-100 dark:bg-zinc-800/80 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-700'
          }`}
        >
          <span>⭐</span>
          <span>Favorites ({favoritesCount})</span>
        </button>

        <button
          id="filter-tab-pinned"
          onClick={() => setActiveFilterTab('pinned')}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer flex items-center gap-1.5 ${
            activeFilterTab === 'pinned'
              ? 'bg-indigo-600 text-white shadow-2xs'
              : 'bg-zinc-100 dark:bg-zinc-800/80 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-700'
          }`}
        >
          <span>📌</span>
          <span>Pinned ({pinnedCount})</span>
        </button>

        <button
          id="filter-tab-archived"
          onClick={() => setActiveFilterTab('archived')}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer flex items-center gap-1.5 ${
            activeFilterTab === 'archived'
              ? 'bg-indigo-600 text-white shadow-2xs'
              : 'bg-zinc-100 dark:bg-zinc-800/80 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-700'
          }`}
        >
          <span>📦</span>
          <span>Archived ({archivedCount})</span>
        </button>
      </div>

      {/* Horizontal Tag Filters */}
      {allTagsWithCount.length > 0 && (
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          <button
            onClick={() => setSelectedTag(null)}
            className={`px-2.5 py-1 rounded-md text-xs font-medium shrink-0 transition cursor-pointer ${
              selectedTag === null
                ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 font-semibold'
                : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-700'
            }`}
          >
            All Tags
          </button>
          {allTagsWithCount.map(({ tag, count }) => (
            <button
              key={tag}
              onClick={() => setSelectedTag(selectedTag === tag ? null : tag)}
              className={`px-2.5 py-1 rounded-md text-xs font-medium shrink-0 transition cursor-pointer flex items-center gap-1 ${
                selectedTag === tag
                  ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 font-semibold'
                  : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-700'
              }`}
            >
              <span>{tag}</span>
              <span className="opacity-60 text-[10px]">({count})</span>
            </button>
          ))}
        </div>
      )}

      {/* Select All & Bulk Action Bar */}
      {filteredSessions.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-500 dark:text-zinc-400 px-1 py-1 bg-zinc-50 dark:bg-zinc-900/50 rounded-lg border border-zinc-200/60 dark:border-zinc-800/60">
          <button
            id="history-select-all-btn"
            onClick={handleToggleSelectAll}
            className="flex items-center gap-2 font-medium hover:text-zinc-900 dark:hover:text-zinc-200 transition cursor-pointer px-2 py-1"
          >
            {selectedIds.length === filteredSessions.length && filteredSessions.length > 0 ? (
              <CheckSquare className="w-4 h-4 text-indigo-600" />
            ) : (
              <Square className="w-4 h-4 text-zinc-400" />
            )}
            <span>Select All ({filteredSessions.length})</span>
          </button>

          {selectedIds.length > 0 && (
            <div className="flex items-center gap-2">
              <span className="font-medium text-zinc-700 dark:text-zinc-300">
                {selectedIds.length} selected
              </span>
              <button
                id="bulk-delete-sessions-btn"
                onClick={() => setShowBulkDeleteModal(true)}
                className="flex items-center gap-1.5 px-3 py-1 rounded-md bg-red-500 hover:bg-red-600 text-white font-semibold text-xs transition cursor-pointer shadow-2xs"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete Selected ({selectedIds.length})</span>
              </button>
              <button
                onClick={() => setSelectedIds([])}
                className="text-xs text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200 px-2 py-1 cursor-pointer"
              >
                Clear
              </button>
            </div>
          )}
        </div>
      )}

      {/* Sessions List */}
      <div className="space-y-3.5">
        {filteredSessions.length === 0 ? (
          <div className="p-10 text-center rounded-2xl bg-white dark:bg-[#111622] border border-zinc-200/90 dark:border-zinc-800/80 space-y-3">
            <p className="text-base font-serif font-semibold text-zinc-800 dark:text-zinc-200">
              No LucidLog entries found matching your criteria
            </p>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Try adjusting your search query, clearing tag filters, or write a new LucidLog entry.
            </p>
            <button
              onClick={onNewLog}
              className="mt-2 inline-flex items-center gap-2 h-9 px-4 rounded-lg bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 transition cursor-pointer"
            >
              <PenSquare className="w-3.5 h-3.5" />
              <span>Write a LucidLog Entry</span>
            </button>
          </div>
        ) : (
          filteredSessions.map((session) => {
            const moodObj = MOOD_OPTIONS.find((m) => m.id === session.mood);
            const isSelected = selectedIds.includes(session.id);

            return (
              <div
                key={session.id}
                id={`session-card-${session.id}`}
                className="p-5 rounded-xl bg-white dark:bg-[#111622] border border-zinc-200/90 dark:border-zinc-800/80 shadow-2xs hover:border-indigo-300 dark:hover:border-indigo-700/60 transition-all duration-150 space-y-3 group"
              >
                {/* Top Row: Select, Pinned Badge, Mood, Title, Star/Pin/Delete Actions */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 flex-1 min-w-0">
                    <button
                      onClick={() => handleToggleSelect(session.id)}
                      className="mt-1 text-zinc-400 hover:text-indigo-600 transition cursor-pointer shrink-0"
                    >
                      {isSelected ? (
                        <CheckSquare className="w-4 h-4 text-indigo-600" />
                      ) : (
                        <Square className="w-4 h-4 text-zinc-300 dark:text-zinc-700" />
                      )}
                    </button>

                    <div className="space-y-1 flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        {session.isPinned && (
                          <span className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300">
                            <Pin className="w-2.5 h-2.5 fill-indigo-600" />
                            <span>Pinned</span>
                          </span>
                        )}

                        {moodObj && (
                          <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 flex items-center gap-1">
                            <span>{moodObj.emoji}</span>
                            <span>{moodObj.label}</span>
                          </span>
                        )}
                      </div>

                      <h2
                        onClick={() => onOpenSession(session)}
                        className="text-lg font-serif font-bold text-zinc-900 dark:text-zinc-100 hover:text-indigo-600 dark:hover:text-indigo-400 transition cursor-pointer truncate"
                      >
                        {session.title}
                      </h2>
                    </div>
                  </div>

                  {/* Card Quick Actions */}
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      id={`favorite-session-btn-${session.id}`}
                      onClick={() => onToggleFavorite(session.id)}
                      title={session.isFavorite ? 'Remove favorite' : 'Add to favorites'}
                      className="p-1.5 rounded-lg text-zinc-400 hover:text-amber-500 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition cursor-pointer"
                    >
                      <Star
                        className={`w-4 h-4 ${
                          session.isFavorite ? 'fill-amber-500 text-amber-500' : ''
                        }`}
                      />
                    </button>

                    <button
                      id={`pin-session-btn-${session.id}`}
                      onClick={() => onTogglePin(session.id)}
                      title={session.isPinned ? 'Unpin' : 'Pin to top'}
                      className="p-1.5 rounded-lg text-zinc-400 hover:text-indigo-500 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition cursor-pointer"
                    >
                      <Pin
                        className={`w-4 h-4 ${
                          session.isPinned ? 'fill-indigo-500 text-indigo-500' : ''
                        }`}
                      />
                    </button>

                    <button
                      id={`edit-session-btn-${session.id}`}
                      onClick={() => onOpenSession(session)}
                      title="Edit LucidLog"
                      className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition cursor-pointer"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>

                    <button
                      id={`delete-session-btn-${session.id}`}
                      onClick={() => setSessionPendingDelete(session)}
                      title="Delete LucidLog entry"
                      className="p-1.5 rounded-lg text-zinc-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 transition cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Excerpt */}
                {session.content && (
                  <p
                    onClick={() => onOpenSession(session)}
                    className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed line-clamp-2 cursor-pointer"
                  >
                    {session.content}
                  </p>
                )}

                {/* AI Summary Box */}
                {session.summary && (
                  <div className="p-3 rounded-lg bg-indigo-50/50 dark:bg-indigo-950/20 border border-indigo-200/50 dark:border-indigo-800/30 text-xs text-zinc-700 dark:text-zinc-300 flex items-start gap-2">
                    <Sparkles className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-semibold text-zinc-900 dark:text-zinc-100">AI Summary: </span>
                      <span>{session.summary}</span>
                    </div>
                  </div>
                )}

                {/* Card Bottom Row: Date, Word Count, Tags */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 text-xs text-zinc-500 dark:text-zinc-400 border-t border-zinc-100 dark:border-zinc-800/60">
                  <div className="flex items-center gap-2.5">
                    <div className="flex items-center gap-1 text-[11px]">
                      <Calendar className="w-3 h-3" />
                      <span>{formatDate(session.createdAt)}</span>
                    </div>
                    <span>•</span>
                    <span className="text-[11px]">{session.wordCount || 0} words</span>
                  </div>

                  {session.tags && session.tags.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1">
                      {session.tags.map((t) => (
                        <span
                          key={t}
                          className="px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 text-[10px] font-medium"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Single Entry Delete Confirmation Modal */}
      {sessionPendingDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div
            id="delete-single-confirmation-modal"
            className="w-full max-w-md bg-white dark:bg-[#111622] rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-2xl p-6 space-y-4 animate-in zoom-in-95 duration-150"
          >
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800/50 flex items-center justify-center text-red-600 dark:text-red-400 shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div className="space-y-1 flex-1">
                <h3 className="text-lg font-serif font-bold text-zinc-900 dark:text-zinc-100">
                  Delete Journal Entry?
                </h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
                  Are you sure you want to delete this entry? It will be permanently removed from your archive.
                </p>
              </div>
            </div>

            <div className="p-3 rounded-lg bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200/70 dark:border-zinc-800 text-xs text-zinc-700 dark:text-zinc-300 font-medium">
              <span className="text-zinc-400 dark:text-zinc-500 mr-1.5 font-normal">Entry:</span>
              <span className="font-semibold text-zinc-900 dark:text-zinc-100">{sessionPendingDelete.title || 'Untitled Entry'}</span>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                id="cancel-delete-single-btn"
                onClick={() => setSessionPendingDelete(null)}
                className="px-4 h-9 rounded-lg text-xs font-semibold text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                id="confirm-delete-single-btn"
                onClick={handleConfirmSingleDelete}
                className="flex items-center gap-1.5 px-4 h-9 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold shadow-xs transition cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete Permanently</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bulk Delete Confirmation Modal */}
      {showBulkDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div
            id="delete-bulk-confirmation-modal"
            className="w-full max-w-md bg-white dark:bg-[#111622] rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-2xl p-6 space-y-4 animate-in zoom-in-95 duration-150"
          >
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800/50 flex items-center justify-center text-red-600 dark:text-red-400 shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div className="space-y-1 flex-1">
                <h3 className="text-lg font-serif font-bold text-zinc-900 dark:text-zinc-100">
                  Delete {selectedIds.length} Journal Entries?
                </h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
                  Are you sure you want to permanently delete all {selectedIds.length} selected entries? This batch operation cannot be undone.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                id="cancel-bulk-delete-btn"
                onClick={() => setShowBulkDeleteModal(false)}
                className="px-4 h-9 rounded-lg text-xs font-semibold text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                id="confirm-bulk-delete-btn"
                onClick={handleConfirmBulkDelete}
                className="flex items-center gap-1.5 px-4 h-9 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold shadow-xs transition cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete All ({selectedIds.length})</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
