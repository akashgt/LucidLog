/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import { NeuralTelemetryProvider } from './context/NeuralTelemetryContext';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { DashboardView } from './components/DashboardView';
import { NewJournalView } from './components/NewJournalView';
import { HistoryView } from './components/HistoryView';
import { AIConversationsView } from './components/AIConversationsView';
import { InsightsReviewView } from './components/InsightsReviewView';
import { GoalsView } from './components/GoalsView';
import { SettingsView } from './components/SettingsView';
import { QuickTalkModal } from './components/QuickTalkModal';
import { ThreatModelModal } from './components/ThreatModelModal';
import { ConstitutionModal } from './components/ConstitutionModal';
import { AuthModal } from './components/AuthModal';
import { NeuralFlowModal } from './components/NeuralFlowModal';
import {
  JournalSession,
  GoalItem,
  AIConversation,
  UserPreferences,
  GeminiModelId,
} from './types/journal';
import { AlertCircle, X, Loader2 } from 'lucide-react';

const MainAppLayout: React.FC = () => {
  const { user, error, clearError, loading, getIdToken } = useAuth();
  const [activeTab, setActiveTab] = useState<
    'dashboard' | 'new_journal' | 'history' | 'conversations' | 'insights' | 'goals' | 'settings'
  >('dashboard');

  const [selectedModel, setSelectedModel] = useState<GeminiModelId>('gemini-2.5-flash');
  const [searchQuery, setSearchQuery] = useState('');
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isQuickTalkOpen, setIsQuickTalkOpen] = useState(false);
  const [isThreatModalOpen, setIsThreatModalOpen] = useState(false);
  const [isConstitutionOpen, setIsConstitutionOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isNeuralFlowModalOpen, setIsNeuralFlowModalOpen] = useState(false);

  // Data Stores
  const [sessions, setSessions] = useState<JournalSession[]>([]);
  const [goals, setGoals] = useState<GoalItem[]>([]);
  const [conversations, setConversations] = useState<AIConversation[]>([]);
  const [preferences, setPreferences] = useState<UserPreferences>({
    aiModel: 'gemini-3.6-flash',
    theme: 'system',
    autoTagging: true,
    showDailyPrompt: true,
    weeklyReviewNotifications: true,
  });

  // Editing state for new journal
  const [sessionToEdit, setSessionToEdit] = useState<JournalSession | null>(null);
  const [initialPromptForNew, setInitialPromptForNew] = useState<string | undefined>(undefined);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);

  // Load all initial data from backend
  const refreshAllData = async () => {
    try {
      const token = await getIdToken();
      const authHeader = `Bearer ${token || 'demo-jwt-token'}`;

      const [sessRes, goalsRes, convRes, prefRes] = await Promise.all([
        fetch('/api/sessions', { headers: { Authorization: authHeader } }),
        fetch('/api/goals', { headers: { Authorization: authHeader } }),
        fetch('/api/conversations', { headers: { Authorization: authHeader } }),
        fetch('/api/preferences', { headers: { Authorization: authHeader } }),
      ]);

      if (sessRes.ok) {
        const d = await sessRes.json();
        if (d.sessions) setSessions(d.sessions);
      }
      if (goalsRes.ok) {
        const d = await goalsRes.json();
        if (d.goals) setGoals(d.goals);
      }
      if (convRes.ok) {
        const d = await convRes.json();
        if (d.conversations) {
          setConversations(d.conversations);
          if (d.conversations.length > 0 && !activeConversationId) {
            setActiveConversationId(d.conversations[0].id);
          }
        }
      }
      if (prefRes.ok) {
        const d = await prefRes.json();
        if (d.preferences) {
          setPreferences(d.preferences);
          if (d.preferences.aiModel) setSelectedModel(d.preferences.aiModel);
        }
      }
    } catch (err) {
      console.warn('Initial data load error:', err);
    }
  };

  // Synchronize state when active user changes or logs out (OWASP A01 Data Isolation)
  useEffect(() => {
    setSessions([]);
    setGoals([]);
    setConversations([]);
    setActiveConversationId(null);
    refreshAllData();
  }, [user?.uid]);

  // Session Handlers
  const handleSaveSession = async (sessionData: Partial<JournalSession>) => {
    try {
      const token = await getIdToken();
      const res = await fetch('/api/sessions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token || 'demo-jwt-token'}`,
        },
        body: JSON.stringify(sessionData),
      });

      if (res.ok) {
        const data = await res.json();
        if (data.session) {
          setSessions((prev) => {
            const idx = prev.findIndex((s) => s.id === data.session.id);
            if (idx >= 0) {
              const updated = [...prev];
              updated[idx] = data.session;
              return updated;
            }
            return [data.session, ...prev];
          });
        }
      }
    } catch (err) {
      console.error('Failed to save session:', err);
    }
  };

  const handleToggleFavorite = async (sessionId: string) => {
    const target = sessions.find((s) => s.id === sessionId);
    if (!target) return;
    const nextFav = !target.isFavorite;

    setSessions((prev) =>
      prev.map((s) => (s.id === sessionId ? { ...s, isFavorite: nextFav } : s))
    );

    try {
      const token = await getIdToken();
      await fetch(`/api/sessions/${sessionId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token || 'demo-jwt-token'}`,
        },
        body: JSON.stringify({ isFavorite: nextFav }),
      });
    } catch (err) {
      console.error('Failed to toggle favorite:', err);
    }
  };

  const handleTogglePin = async (sessionId: string) => {
    const target = sessions.find((s) => s.id === sessionId);
    if (!target) return;
    const nextPin = !target.isPinned;

    setSessions((prev) =>
      prev.map((s) => (s.id === sessionId ? { ...s, isPinned: nextPin } : s))
    );

    try {
      const token = await getIdToken();
      await fetch(`/api/sessions/${sessionId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token || 'demo-jwt-token'}`,
        },
        body: JSON.stringify({ isPinned: nextPin }),
      });
    } catch (err) {
      console.error('Failed to toggle pin:', err);
    }
  };

  const handleDeleteSession = async (sessionId: string) => {
    setSessions((prev) => prev.filter((s) => s.id !== sessionId));

    try {
      const token = await getIdToken();
      await fetch(`/api/sessions/${sessionId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token || 'demo-jwt-token'}` },
      });
    } catch (err) {
      console.error('Failed to delete session:', err);
    }
  };

  const handleDeleteMultipleSessions = async (sessionIds: string[]) => {
    if (!sessionIds || sessionIds.length === 0) return;
    const idSet = new Set(sessionIds);
    setSessions((prev) => prev.filter((s) => !idSet.has(s.id)));

    try {
      const token = await getIdToken();
      await fetch('/api/sessions/bulk-delete', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token || 'demo-jwt-token'}`,
        },
        body: JSON.stringify({ ids: sessionIds }),
      });
    } catch (err) {
      console.error('Failed to bulk delete sessions:', err);
    }
  };

  // Goal Handlers
  const handleCreateGoal = async (goalData: Partial<GoalItem>) => {
    const tempId = goalData.id || `goal_${Date.now()}`;
    const optimisticGoal: GoalItem = {
      id: tempId,
      userId: user?.uid || 'usr_guest',
      title: goalData.title || 'New Goal',
      description: goalData.description || '',
      status: goalData.status || 'in_progress',
      milestones: goalData.milestones || [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    // Immediately reflect in UI
    setGoals((prev) => [optimisticGoal, ...prev]);

    try {
      const token = await getIdToken();
      const res = await fetch('/api/goals', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token || 'demo-jwt-token'}`,
        },
        body: JSON.stringify(goalData),
      });

      if (res.ok) {
        const data = await res.json();
        if (data.goal) {
          setGoals((prev) => prev.map((g) => (g.id === tempId ? data.goal : g)));
        }
      } else {
        console.warn('Failed to persist goal on server, keeping local optimistic state');
      }
    } catch (err) {
      console.error('Failed to create goal:', err);
    }
  };

  const handleToggleMilestone = async (goalId: string, milestoneId: string) => {
    const goal = goals.find((g) => g.id === goalId);
    if (!goal) return;

    const updatedMilestones = goal.milestones.map((m) =>
      m.id === milestoneId ? { ...m, completed: !m.completed } : m
    );
    const allDone = updatedMilestones.every((m) => m.completed);
    const updatedStatus = allDone ? 'completed' : 'in_progress';

    setGoals((prev) =>
      prev.map((g) =>
        g.id === goalId ? { ...g, milestones: updatedMilestones, status: updatedStatus } : g
      )
    );

    try {
      const token = await getIdToken();
      await fetch(`/api/goals/${goalId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token || 'demo-jwt-token'}`,
        },
        body: JSON.stringify({
          milestones: updatedMilestones,
          status: updatedStatus,
        }),
      });
    } catch (err) {
      console.error('Failed to toggle milestone:', err);
    }
  };

  const handleDeleteGoal = async (goalId: string) => {
    setGoals((prev) => prev.filter((g) => g.id !== goalId));
    try {
      const token = await getIdToken();
      await fetch(`/api/goals/${goalId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token || 'demo-jwt-token'}` },
      });
    } catch (err) {
      console.error('Failed to delete goal:', err);
    }
  };

  // Conversation Handlers
  const handleCreateConversation = async (mode: any = 'reflect') => {
    try {
      const token = await getIdToken();
      const res = await fetch('/api/conversations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token || 'demo-jwt-token'}`,
        },
        body: JSON.stringify({
          title: `LucidLog Dialogue (${mode})`,
          mode,
          contextRecentCount: 3,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        if (data.conversation) {
          setConversations((prev) => [data.conversation, ...prev]);
          setActiveConversationId(data.conversation.id);
          return data.conversation.id;
        }
      }
    } catch (err) {
      console.error('Failed to create conversation:', err);
    }
    return '';
  };

  const handleDeleteConversation = async (id: string) => {
    setConversations((prev) => prev.filter((c) => c.id !== id));
    if (activeConversationId === id) {
      const remaining = conversations.filter((c) => c.id !== id);
      if (remaining.length > 0) setActiveConversationId(remaining[0].id);
      else setActiveConversationId(null);
    }

    try {
      const token = await getIdToken();
      await fetch(`/api/conversations/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token || 'demo-jwt-token'}` },
      });
    } catch (err) {
      console.error('Failed to delete conversation:', err);
    }
  };

  const handleClearConversationMessages = async (id: string) => {
    setConversations((prev) =>
      prev.map((c) => (c.id === id ? { ...c, messages: [] } : c))
    );
    try {
      const token = await getIdToken();
      await fetch(`/api/conversations/${id}/clear`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token || 'demo-jwt-token'}` },
      });
    } catch (err) {
      console.error('Failed to clear conversation messages:', err);
    }
  };

  // Preferences Handler
  const handleUpdatePreferences = async (prefData: Partial<UserPreferences>) => {
    setPreferences((prev) => ({ ...prev, ...prefData }));
    if (prefData.aiModel) setSelectedModel(prefData.aiModel);
    try {
      const token = await getIdToken();
      await fetch('/api/preferences', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token || 'demo-jwt-token'}`,
        },
        body: JSON.stringify(prefData),
      });
    } catch (err) {
      console.error('Failed to update preferences:', err);
    }
  };

  // Export Data Handlers
  const handleExportAll = (format: 'json' | 'markdown') => {
    if (format === 'json') {
      const exportObject = {
        exportedAt: new Date().toISOString(),
        user: { uid: user?.uid, email: user?.email, name: user?.displayName },
        sessions,
        goals,
        conversations,
        preferences,
      };
      const blob = new Blob([JSON.stringify(exportObject, null, 2)], {
        type: 'application/json',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `LucidLog_Archive_${Date.now()}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } else {
      let md = `# LucidLog Archive\n*Exported on ${new Date().toLocaleDateString()}*\n\n---\n\n`;
      sessions.forEach((s) => {
        md += `## ${s.title}\n`;
        md += `**Date:** ${new Date(Number(s.createdAt)).toLocaleDateString()} | **Mood:** ${s.mood || 'thoughtful'}\n`;
        if (s.tags && s.tags.length > 0) md += `**Tags:** ${s.tags.join(' ')}\n\n`;
        md += `${s.content || ''}\n\n`;
        if (s.summary) md += `> **AI Synthesis:** ${s.summary}\n\n`;
        if (s.coreInsight) md += `> **Core Insight:** ${s.coreInsight}\n\n`;
        if (s.actionItem) md += `> **Action Item:** ${s.actionItem}\n\n`;
        md += `---\n\n`;
      });
      const blob = new Blob([md], { type: 'text/markdown' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `LucidLog_Entries_${Date.now()}.md`;
      a.click();
      URL.revokeObjectURL(url);
    }
  };

  const handleClearAllData = async () => {
    if (!window.confirm('Reset all demo state to fresh default state?')) return;
    try {
      const token = await getIdToken();
      await fetch('/api/reset', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token || 'demo-jwt-token'}` },
      });
      await refreshAllData();
      setActiveTab('dashboard');
    } catch (err) {
      console.error('Failed to reset:', err);
    }
  };

  // Quick navigation helpers
  const handleStartLogWithPrompt = (promptText: string) => {
    setSessionToEdit(null);
    setInitialPromptForNew(promptText);
    setActiveTab('new_journal');
  };

  const handleOpenSessionInEditor = (session: JournalSession) => {
    setSessionToEdit(session);
    setInitialPromptForNew(undefined);
    setActiveTab('new_journal');
  };

  const handleSaveQuickTalkAsJournal = (title: string, content: string) => {
    setSessionToEdit(null);
    setInitialPromptForNew(content);
    setActiveTab('new_journal');
  };

  const handleSelectTagFilterFromInsights = (tag: string) => {
    setSearchQuery(tag);
    setActiveTab('history');
  };

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-[#0B0F17] text-zinc-900 dark:text-zinc-100 flex transition-colors duration-200">
      {/* Left Persistent Navigation Sidebar */}
      <Sidebar
        activeTab={activeTab}
        sessionsCount={sessions.length}
        activeGoalsCount={goals.filter((g) => g.status === 'in_progress').length}
        onSelectTab={(tab) => {
          if (tab === 'new_journal') {
            setSessionToEdit(null);
            setInitialPromptForNew(undefined);
          }
          setActiveTab(tab);
        }}
        isOpenMobile={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
        onOpenThreatModel={() => setIsThreatModalOpen(true)}
        onOpenConstitution={() => setIsConstitutionOpen(true)}
        onOpenAuthModal={() => setIsAuthModalOpen(true)}
        onOpenNeuralFlowModal={() => setIsNeuralFlowModalOpen(true)}
      />

      {/* Main Right Workspace Area */}
      <div className="lg:pl-64 flex-1 flex flex-col min-w-0 min-h-screen w-full">
        {/* Global Header */}
        <Header
          onToggleMobileSidebar={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)}
          onOpenThreatModel={() => setIsThreatModalOpen(true)}
          onOpenConstitution={() => setIsConstitutionOpen(true)}
          onOpenNeuralFlowModal={() => setIsNeuralFlowModalOpen(true)}
          onOpenQuickTalk={() => setIsQuickTalkOpen(true)}
          onOpenAuthModal={() => setIsAuthModalOpen(true)}
          onSelectTab={setActiveTab}
          searchQuery={searchQuery}
          onSearchChange={(q) => {
            setSearchQuery(q);
            if (activeTab !== 'history' && q.trim()) {
              setActiveTab('history');
            }
          }}
        />

        {/* Global Error Banner */}
        {error && (
          <div className="max-w-6xl mx-auto w-full px-4 sm:px-6 pt-4">
            <div className="p-3.5 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-700 dark:text-red-300 text-xs flex items-center justify-between shadow-xs">
              <div className="flex items-center gap-2.5">
                <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
                <span>{error}</span>
              </div>
              <button
                onClick={clearError}
                className="p-1 text-red-500 hover:text-red-700 rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Dynamic Main Viewport */}
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 max-w-6xl w-full mx-auto">
          {loading ? (
            <div className="h-[60vh] flex flex-col items-center justify-center space-y-3">
              <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
              <p className="text-xs text-zinc-500 font-medium">
                Initializing encrypted LucidLog workspace...
              </p>
            </div>
          ) : (
            <>
              {activeTab === 'dashboard' && (
                <DashboardView
                  sessions={sessions}
                  goals={goals}
                  onSelectTab={(tab) => {
                    if (tab === 'new_journal') {
                      setSessionToEdit(null);
                      setInitialPromptForNew(undefined);
                    }
                    setActiveTab(tab);
                  }}
                  onOpenSession={handleOpenSessionInEditor}
                  onToggleMilestone={handleToggleMilestone}
                  onCreateGoal={handleCreateGoal}
                  onStartLogWithPrompt={handleStartLogWithPrompt}
                  onOpenQuickTalk={() => setIsQuickTalkOpen(true)}
                  onOpenNeuralFlowModal={() => setIsNeuralFlowModalOpen(true)}
                />
              )}

              {activeTab === 'new_journal' && (
                <NewJournalView
                  sessionToEdit={sessionToEdit}
                  initialPrompt={initialPromptForNew}
                  preferences={preferences}
                  onSaveSession={handleSaveSession}
                  onDeleteSession={handleDeleteSession}
                  onBack={() => setActiveTab('history')}
                  onSelectTab={setActiveTab}
                />
              )}

              {activeTab === 'history' && (
                <HistoryView
                  sessions={sessions}
                  onOpenSession={handleOpenSessionInEditor}
                  onNewLog={() => {
                    setSessionToEdit(null);
                    setInitialPromptForNew(undefined);
                    setActiveTab('new_journal');
                  }}
                  onToggleFavorite={handleToggleFavorite}
                  onTogglePin={handleTogglePin}
                  onDeleteSession={handleDeleteSession}
                  onDeleteMultipleSessions={handleDeleteMultipleSessions}
                  onExportAll={handleExportAll}
                  searchQuery={searchQuery}
                  onSearchChange={setSearchQuery}
                  onSelectTab={setActiveTab}
                />
              )}

              {activeTab === 'conversations' && (
                <AIConversationsView
                  conversations={conversations}
                  activeConversationId={activeConversationId}
                  onSelectConversation={setActiveConversationId}
                  onCreateConversation={handleCreateConversation}
                  onDeleteConversation={handleDeleteConversation}
                  onClearConversationMessages={handleClearConversationMessages}
                  selectedModel={selectedModel}
                  preferences={preferences}
                  onUpdatePreferences={handleUpdatePreferences}
                />
              )}

              {activeTab === 'insights' && (
                <InsightsReviewView
                  sessions={sessions}
                  onSelectTagFilter={handleSelectTagFilterFromInsights}
                />
              )}

              {activeTab === 'goals' && (
                <GoalsView
                  goals={goals}
                  onCreateGoal={handleCreateGoal}
                  onToggleMilestone={handleToggleMilestone}
                  onDeleteGoal={handleDeleteGoal}
                />
              )}

              {activeTab === 'settings' && (
                <SettingsView
                  preferences={preferences}
                  onUpdatePreferences={handleUpdatePreferences}
                  onExportAll={handleExportAll}
                  onClearAllData={handleClearAllData}
                  onOpenAuthModal={() => setIsAuthModalOpen(true)}
                />
              )}
            </>
          )}
        </main>
      </div>

      {/* Global Quick Talk Modal */}
      <QuickTalkModal
        isOpen={isQuickTalkOpen}
        onClose={() => setIsQuickTalkOpen(false)}
        onSaveAsJournal={handleSaveQuickTalkAsJournal}
        selectedModel={selectedModel}
      />

      {/* Threat Model Modal */}
      <ThreatModelModal
        isOpen={isThreatModalOpen}
        onClose={() => setIsThreatModalOpen(false)}
      />

      {/* Security Constitution Modal */}
      <ConstitutionModal
        isOpen={isConstitutionOpen}
        onClose={() => setIsConstitutionOpen(false)}
      />

      {/* Account & Google Authentication Modal */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
      />

      {/* Cognitive Topology & FLUX Modal */}
      <NeuralFlowModal
        isOpen={isNeuralFlowModalOpen}
        onClose={() => setIsNeuralFlowModalOpen(false)}
        preferences={preferences}
        onUpdatePreferences={handleUpdatePreferences}
      />
    </div>
  );
};

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <NeuralTelemetryProvider>
          <MainAppLayout />
        </NeuralTelemetryProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
