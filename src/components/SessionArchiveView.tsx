import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { JournalSession, GeminiModelId } from '../types/journal';
import { getModelInfo } from '../services/geminiModels';
import {
  Search,
  Calendar,
  Sparkles,
  ArrowUpRight,
  Plus,
  Trash2,
  Download,
  Filter,
  BarChart3,
  CheckCircle2,
  Tag,
  Clock,
  MessageSquare,
  ShieldCheck,
  TrendingUp,
  Cpu,
} from 'lucide-react';

interface SessionArchiveViewProps {
  onSelectSession: (sessionId: string) => void;
  onNewSession: () => void;
  selectedModel: GeminiModelId;
}

export const SessionArchiveView: React.FC<SessionArchiveViewProps> = ({
  onSelectSession,
  onNewSession,
  selectedModel,
}) => {
  const { user, getIdToken } = useAuth();
  const [sessions, setSessions] = useState<JournalSession[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTagFilter, setSelectedTagFilter] = useState<string>('All');
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const fetchSessions = async () => {
    setIsLoading(true);
    try {
      const idToken = await getIdToken();
      const res = await fetch('/api/sessions', {
        headers: {
          Authorization: `Bearer ${idToken || 'demo-jwt-token'}`,
          'x-user-id': user?.uid || 'usr_anonymous',
        },
      });
      const data = await res.json();
      if (data.sessions) {
        setSessions(data.sessions);
      }
    } catch (err) {
      console.error('Error fetching sessions:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSessions();
  }, [user]);

  const handleDeleteSession = async (sessionId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setDeletingId(sessionId);
    try {
      const idToken = await getIdToken();
      await fetch(`/api/sessions/${sessionId}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${idToken || 'demo-jwt-token'}`,
          'x-user-id': user?.uid || 'usr_anonymous',
        },
      });
      setSessions((prev) => prev.filter((s) => s.id !== sessionId));
    } catch (err) {
      console.error('Failed to delete session:', err);
    } finally {
      setDeletingId(null);
    }
  };

  const handleExportSingleSession = (session: JournalSession, e: React.MouseEvent) => {
    e.stopPropagation();
    let md = `# LucidLog Session: ${session.title}\n\n`;
    md += `- **Date:** ${new Date(session.createdAt).toLocaleString()}\n`;
    md += `- **Model:** \`${session.modelUsed || selectedModel}\`\n`;
    md += `- **Clarity Score:** ${Math.round((session.sentimentScore || 0.85) * 100)}%\n`;
    md += `- **Tags:** ${(session.tags || []).join(' ')}\n\n`;
    if (session.summary) {
      md += `## Synthesis\n> ${session.summary}\n\n`;
    }
    const blob = new Blob([md], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${session.title.toLowerCase().replace(/[^a-z0-9]/g, '_')}_${session.id}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Collect all unique tags across all sessions
  const allTags = Array.from(
    new Set(sessions.flatMap((s) => s.tags || []).map((t) => t.replace('#', '')))
  );

  // Filter sessions
  const filteredSessions = sessions.filter((session) => {
    const matchesSearch =
      session.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (session.summary && session.summary.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (session.tags && session.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase())));

    const matchesTag =
      selectedTagFilter === 'All' ||
      (session.tags && session.tags.some((t) => t.toLowerCase().includes(selectedTagFilter.toLowerCase())));

    return matchesSearch && matchesTag;
  });

  // Calculate metrics
  const totalSessions = sessions.length;
  const avgSentiment =
    sessions.length > 0
      ? Math.round((sessions.reduce((acc, s) => acc + (s.sentimentScore || 0.85), 0) / sessions.length) * 100)
      : 88;
  const totalExchanges = sessions.reduce((acc, s) => acc + (s.messageCount || 1), 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-in fade-in duration-200">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight flex items-center gap-2">
            Introspection & Session Archive
            <span className="text-xs font-mono px-2.5 py-0.5 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20 font-normal">
              {totalSessions} Sessions
            </span>
          </h1>
          <p className="text-xs text-slate-400">
            Search, filter, and audit past cognitive synthesis logs, thought partner transcripts, and mental momentum.
          </p>
        </div>

        <button
          onClick={onNewSession}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold shadow-lg shadow-blue-600/30 transition-all cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>New Journal Session</span>
        </button>
      </div>

      {/* Analytics KPI Overview Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400">
            <MessageSquare className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] font-medium text-slate-400">Total Thought Turns</p>
            <h3 className="text-lg font-bold text-white">{totalExchanges} Exchanges</h3>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-emerald-600/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] font-medium text-slate-400">Average Mental Clarity</p>
            <h3 className="text-lg font-bold text-emerald-400">{avgSentiment}% Momentum</h3>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-purple-600/20 border border-purple-500/30 flex items-center justify-center text-purple-400">
            <Cpu className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] font-medium text-slate-400">Active Thought Partner</p>
            <h3 className="text-lg font-bold text-purple-300">
              {getModelInfo(selectedModel).shortName}
            </h3>
          </div>
        </div>
      </div>

      {/* Search & Tag Filter Bar */}
      <div className="p-4 rounded-2xl bg-slate-900/70 border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search introspections by keywords, insights, or topics..."
            className="w-full pl-10 pr-4 py-2 bg-slate-950/80 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
          />
        </div>

        {/* Tag Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
          <button
            onClick={() => setSelectedTagFilter('All')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap cursor-pointer ${
              selectedTagFilter === 'All'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'bg-slate-950/70 text-slate-400 hover:text-slate-200 border border-slate-800'
            }`}
          >
            All
          </button>
          {allTags.slice(0, 6).map((tag) => (
            <button
              key={tag}
              onClick={() => setSelectedTagFilter(tag)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap cursor-pointer ${
                selectedTagFilter === tag
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-slate-950/70 text-slate-400 hover:text-slate-200 border border-slate-800'
              }`}
            >
              #{tag}
            </button>
          ))}
        </div>
      </div>

      {/* Sessions Grid */}
      {isLoading ? (
        <div className="h-64 flex flex-col items-center justify-center space-y-3">
          <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-xs text-slate-400 font-mono">Loading encrypted session index...</p>
        </div>
      ) : filteredSessions.length === 0 ? (
        <div className="p-12 rounded-2xl bg-slate-900/40 border border-slate-800 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-slate-800 flex items-center justify-center mx-auto text-slate-400">
            <Search className="w-6 h-6" />
          </div>
          <h3 className="text-sm font-bold text-white">No sessions matched your criteria</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            Try adjusting your search keywords or start a fresh journal reflection with Gemini.
          </p>
          <button
            onClick={onNewSession}
            className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition-colors cursor-pointer inline-flex items-center gap-2 mt-2"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Start Fresh Session</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredSessions.map((session) => {
            const modelInfo = getModelInfo(session.modelUsed || selectedModel);
            const clarityPercentage = Math.round((session.sentimentScore || 0.85) * 100);

            return (
              <div
                key={session.id}
                onClick={() => onSelectSession(session.id)}
                className="p-5 rounded-2xl bg-slate-900/80 hover:bg-slate-850/90 border border-slate-800 hover:border-blue-500/50 transition-all cursor-pointer flex flex-col justify-between group shadow-lg hover:shadow-blue-950/20 space-y-4"
              >
                <div className="space-y-3">
                  {/* Top metadata badge row */}
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-mono text-slate-400 flex items-center gap-1">
                      <Clock className="w-3 h-3 text-slate-500" />
                      {new Date(session.createdAt).toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                    <span className={`text-[9px] px-2 py-0.5 rounded-full border ${modelInfo.badgeColor} font-mono`}>
                      {modelInfo.shortName}
                    </span>
                  </div>

                  {/* Title */}
                  <h3 className="text-sm font-bold text-white group-hover:text-blue-300 transition-colors line-clamp-2">
                    {session.title}
                  </h3>

                  {/* Summary */}
                  {session.summary && (
                    <p className="text-xs text-slate-300 line-clamp-3 leading-relaxed bg-slate-950/50 p-2.5 rounded-xl border border-slate-850">
                      "{session.summary}"
                    </p>
                  )}

                  {/* Tags */}
                  {session.tags && session.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {session.tags.slice(0, 3).map((tag, i) => (
                        <span
                          key={i}
                          className="text-[10px] px-2 py-0.5 rounded-md bg-blue-500/10 text-blue-400 border border-blue-500/20 font-mono"
                        >
                          {tag.startsWith('#') ? tag : `#${tag}`}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Footer with clarity meter and actions */}
                <div className="border-t border-slate-800/80 pt-3 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                    <span className="text-emerald-400 font-bold">{clarityPercentage}%</span>
                    <span>Clarity</span>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={(e) => handleExportSingleSession(session, e)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
                      title="Export Markdown"
                    >
                      <Download className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => handleDeleteSession(session.id, e)}
                      disabled={deletingId === session.id}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-950/30 transition-colors"
                      title="Delete Session"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                    <div className="p-1.5 text-blue-400 group-hover:translate-x-0.5 transition-transform">
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
