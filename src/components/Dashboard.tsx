import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { AccountSelectorModal } from './AccountSelectorModal';
import { SessionArchiveView } from './SessionArchiveView';
import { ModelSelector } from './ModelSelector';
import {
  CognitiveEngineTelemetry,
  BlueprintType,
  OptimizationRouteType,
  TelemetryMetrics,
} from './CognitiveEngineTelemetry';
import {
  Sparkles,
  Shield,
  KeyRound,
  Mic,
  MicOff,
  Send,
  Trash2,
  AlertTriangle,
  CheckCircle2,
  RefreshCw,
  PlusCircle,
  Hash,
  Database,
  ArrowUpRight,
  Info,
  Loader2,
  Bot,
  LogIn,
  Users,
  Archive,
  Compass,
  Cpu,
  Volume2,
} from 'lucide-react';
import {
  BlankPagePrompt,
  JournalMessage,
  CognitiveSynthesisResult,
  GeminiModelId,
  JournalSession,
} from '../types/journal';
import { getModelInfo } from '../services/geminiModels';
import { ActiveNavTab } from './Navbar';

interface DashboardProps {
  activeTab?: ActiveNavTab;
  onSelectTab?: (tab: ActiveNavTab) => void;
  selectedModel?: GeminiModelId;
  onSelectModel?: (model: GeminiModelId) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  activeTab = 'workbench',
  onSelectTab,
  selectedModel = 'gemini-3.6-flash',
  onSelectModel,
}) => {
  const { user, getIdToken } = useAuth();
  const [tokenPreview, setTokenPreview] = useState<string | null>(null);
  const [isAccountModalOpen, setIsAccountModalOpen] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isGeneratingPrompts, setIsGeneratingPrompts] = useState(false);
  const [isSynthesizing, setIsSynthesizing] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [currentSessionId, setCurrentSessionId] = useState<string>('sess_active_01');
  const [currentSessionTitle, setCurrentSessionTitle] = useState<string>('Strategic Clarity & Cognitive Flow');

  // Cognitive Engine Configuration & Telemetry
  const [blueprint, setBlueprint] = useState<BlueprintType>('Reflective Mind');
  const [temperature, setTemperature] = useState<number>(0.55);
  const [optimizationRoute, setOptimizationRoute] = useState<OptimizationRouteType>('Focused Embedding Lookup');
  const [telemetryMetrics, setTelemetryMetrics] = useState<TelemetryMetrics>({
    promptTokens: 284,
    contextMatch: 95.3,
    latencySeconds: 0.23,
  });

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Proactive blank page prompts
  const [prompts, setPrompts] = useState<BlankPagePrompt[]>([
    {
      id: 'p1',
      userId: user?.uid || '',
      promptText: 'What was a moment today where your intuition diverged from your analytical plan?',
      category: 'Reflection',
      isUsed: false,
      createdAt: Date.now(),
    },
    {
      id: 'p2',
      userId: user?.uid || '',
      promptText: 'If you had to eliminate one recurring cognitive friction point from your workflow, what would it be?',
      category: 'Strategy',
      isUsed: false,
      createdAt: Date.now(),
    },
    {
      id: 'p3',
      userId: user?.uid || '',
      promptText: 'What is one unsaid realization you have been holding back on acknowledging this week?',
      category: 'Mindset',
      isUsed: false,
      createdAt: Date.now(),
    },
  ]);

  // Active session message history
  const [messages, setMessages] = useState<JournalMessage[]>([
    {
      id: 'm1',
      sessionId: 'sess_active_01',
      userId: user?.uid || '',
      role: 'system',
      content: 'LucidLog Zero-Trust Session Active. Encrypted tenant state isolated.',
      createdAt: Date.now() - 60000,
    },
    {
      id: 'm2',
      sessionId: 'sess_active_01',
      userId: user?.uid || '',
      role: 'model',
      content: `Welcome, ${user?.displayName || 'Seeker'}. I am your introspective thought partner powered by ${getModelInfo(selectedModel).name}. What core challenge, decision, or reflection is on your mind?`,
      modelUsed: selectedModel,
      createdAt: Date.now() - 30000,
    },
  ]);

  // Live cognitive synthesis snapshot
  const [synthesis, setSynthesis] = useState<CognitiveSynthesisResult>({
    summary: 'Initial cognitive exploration balancing immediate focus with strategic reflection.',
    tags: ['#introspection', '#clarity', '#momentum'],
    sentimentScore: 0.88,
    cognitiveThemes: ['Active Inquiry'],
    modelUsed: selectedModel,
  });

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleInspectToken = async () => {
    const token = await getIdToken();
    setTokenPreview(token || 'No active token');
  };

  const handleSelectPrompt = (promptText: string) => {
    setInputText(promptText);
  };

  // Persist session to backend archive
  const syncSessionToBackend = async (
    sessionId: string,
    title: string,
    msgCount: number,
    summaryText: string,
    tagsList: string[],
    sentimentVal: number
  ) => {
    try {
      const token = await getIdToken();
      await fetch('/api/sessions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token || 'demo-jwt-token'}`,
          'x-user-id': user?.uid || 'anonymous',
        },
        body: JSON.stringify({
          id: sessionId,
          title,
          messageCount: msgCount,
          modelUsed: selectedModel,
          summary: summaryText,
          tags: tagsList,
          sentimentScore: sentimentVal,
        }),
      });
    } catch (err) {
      console.warn('Session sync silent error:', err);
    }
  };

  // Live Conversational Thought Partner Chat with Real Backend Call
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    const textToSend = inputText.trim();
    if (!textToSend || isLoading) return;

    setApiError(null);

    const userMessage: JournalMessage = {
      id: 'msg_' + Date.now(),
      sessionId: currentSessionId,
      userId: user?.uid || '',
      role: 'user',
      content: textToSend,
      inputSource: isListening ? 'voice_transcription' : 'text',
      createdAt: Date.now(),
    };

    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setInputText('');
    setIsLoading(true);

    try {
      const token = await getIdToken();
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token || 'unauthenticated'}`,
          'x-user-id': user?.uid || 'anonymous',
        },
        body: JSON.stringify({
          messages: updatedMessages.filter((m) => m.role !== 'system'),
          prompt: textToSend,
          sessionId: currentSessionId,
          temperature,
          blueprint,
          optimizationRoute,
          preferredModel: selectedModel,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `Server responded with status ${response.status}`);
      }

      const data = await response.json();
      if (data.metrics) {
        setTelemetryMetrics(data.metrics);
      }

      const modelMessage: JournalMessage = {
        id: 'msg_res_' + Date.now(),
        sessionId: currentSessionId,
        userId: user?.uid || '',
        role: 'model',
        content: data.reply || 'Acknowledged. How would you like to explore this further?',
        modelUsed: data.modelUsed || selectedModel,
        createdAt: data.timestamp || Date.now(),
      };

      const finalMessages = [...updatedMessages, modelMessage];
      setMessages(finalMessages);

      // Auto-update session title if it is still default
      let newTitle = currentSessionTitle;
      if (currentSessionTitle === 'Strategic Clarity & Cognitive Flow' && textToSend.length > 5) {
        newTitle = textToSend.slice(0, 38) + (textToSend.length > 38 ? '...' : '');
        setCurrentSessionTitle(newTitle);
      }

      // Persist session to backend
      syncSessionToBackend(
        currentSessionId,
        newTitle,
        finalMessages.length,
        synthesis.summary,
        synthesis.tags,
        synthesis.sentimentScore
      );

      // Automatically refresh cognitive synthesis if we have enough messages
      if (finalMessages.length >= 3) {
        triggerSynthesis(finalMessages, newTitle);
      }
    } catch (err: any) {
      console.error('Chat error:', err);
      setApiError(err?.message || 'Failed to connect to Gemini thought partner.');
    } finally {
      setIsLoading(false);
    }
  };

  // Generate Fresh Proactive Blank Page Prompts via Gemini
  const handleRefreshPrompts = async () => {
    setIsGeneratingPrompts(true);
    setApiError(null);
    try {
      const token = await getIdToken();
      const response = await fetch('/api/prompts/refresh', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token || 'unauthenticated'}`,
          'x-user-id': user?.uid || 'anonymous',
        },
        body: JSON.stringify({
          theme: messages.length > 2 ? messages[messages.length - 1].content : 'strategic self-reflection, leverage and clarity',
          preferredModel: selectedModel,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to fetch dynamic prompts');
      }

      const data = await response.json();
      if (Array.isArray(data.prompts) && data.prompts.length > 0) {
        const mappedPrompts: BlankPagePrompt[] = data.prompts.map((p: any, idx: number) => ({
          id: p.id || `p_${Date.now()}_${idx}`,
          userId: user?.uid || '',
          promptText: p.promptText || p.text || 'What is your primary focus for clarity today?',
          category: p.category || 'Reflection',
          isUsed: false,
          createdAt: Date.now(),
        }));
        setPrompts(mappedPrompts);
      }
    } catch (err: any) {
      console.error('Prompt generation error:', err);
    } finally {
      setIsGeneratingPrompts(false);
    }
  };

  // Trigger Cognitive Synthesis Analysis via Gemini
  const triggerSynthesis = async (currentMsgs?: JournalMessage[], sessionTitle?: string) => {
    const msgsToAnalyze = currentMsgs || messages;
    if (msgsToAnalyze.length <= 1) return;

    setIsSynthesizing(true);
    try {
      const token = await getIdToken();
      const response = await fetch('/api/synthesize', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token || 'unauthenticated'}`,
          'x-user-id': user?.uid || 'anonymous',
        },
        body: JSON.stringify({
          messages: msgsToAnalyze.filter((m) => m.role !== 'system'),
          preferredModel: selectedModel,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        const newSummary = data.summary || synthesis.summary;
        const newTags = data.tags || synthesis.tags;
        const newSentiment = data.sentimentScore ?? synthesis.sentimentScore;

        setSynthesis({
          summary: newSummary,
          tags: newTags,
          sentimentScore: newSentiment,
          cognitiveThemes: data.cognitiveThemes || [],
          modelUsed: data.modelUsed || selectedModel,
        });

        syncSessionToBackend(
          currentSessionId,
          sessionTitle || currentSessionTitle,
          msgsToAnalyze.length,
          newSummary,
          newTags,
          newSentiment
        );
      }
    } catch (err) {
      console.error('Synthesis error:', err);
    } finally {
      setIsSynthesizing(false);
    }
  };

  const toggleMic = () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      alert('Speech Recognition is not supported by your browser. Please use Google Chrome or a modern Chromium browser.');
      return;
    }

    if (!isListening) {
      try {
        const SpeechRecognition =
          (window as unknown as { SpeechRecognition?: any }).SpeechRecognition ||
          (window as unknown as { webkitSpeechRecognition?: any }).webkitSpeechRecognition;
        const recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = true;
        recognition.lang = 'en-US';

        recognition.onstart = () => setIsListening(true);
        recognition.onend = () => setIsListening(false);
        recognition.onerror = () => setIsListening(false);

        recognition.onresult = (event: any) => {
          const transcript = Array.from(event.results)
            .map((result: any) => result[0].transcript)
            .join('');
          setInputText(transcript);
        };

        recognition.start();
      } catch (e) {
        console.error('Speech recognition error:', e);
        setIsListening(false);
      }
    } else {
      setIsListening(false);
    }
  };

  const handleStartNewSession = () => {
    const newId = 'sess_' + Date.now();
    setCurrentSessionId(newId);
    setCurrentSessionTitle('New Introspective Reflection');
    setMessages([
      {
        id: 'm_init_' + Date.now(),
        sessionId: newId,
        userId: user?.uid || '',
        role: 'system',
        content: `Fresh session initialized with ${getModelInfo(selectedModel).name}.`,
        createdAt: Date.now(),
      },
      {
        id: 'm_greet_' + Date.now(),
        sessionId: newId,
        userId: user?.uid || '',
        role: 'model',
        content: `Ready for a new exploration, ${user?.displayName || 'Seeker'}. What question, dilemma, or concept would you like to unpack?`,
        modelUsed: selectedModel,
        createdAt: Date.now() + 100,
      },
    ]);
    setSynthesis({
      summary: 'New introspective thought session initiated.',
      tags: ['#new-session', '#focus'],
      sentimentScore: 0.9,
      cognitiveThemes: ['Starting Fresh'],
      modelUsed: selectedModel,
    });
    if (onSelectTab) onSelectTab('workbench');
  };

  const handleSelectSessionFromArchive = (sessionId: string) => {
    setCurrentSessionId(sessionId);
    setCurrentSessionTitle(`Archived Session #${sessionId.slice(-4)}`);
    if (onSelectTab) onSelectTab('workbench');
  };

  // Render Session Archive if active tab is 'sessions'
  if (activeTab === 'sessions') {
    return (
      <SessionArchiveView
        selectedModel={selectedModel}
        onSelectSession={handleSelectSessionFromArchive}
        onNewSession={handleStartNewSession}
      />
    );
  }

  // Default: Render Workbench View
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-in fade-in duration-200">
      {/* Top Banner: Isolation Posture & Quick Controls */}
      <div className="p-4 sm:p-5 rounded-3xl bg-slate-900/80 border border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-xl">
        <div className="flex items-center gap-3.5">
          <div className="p-2.5 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400">
            <Shield className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold text-white font-mono">
                Tenant Scoped: <span className="text-blue-400 font-sans">{user?.uid || 'usr_anonymous'}</span>
              </h2>
              {user?.isDemo && (
                <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-blue-500/10 text-blue-300 border border-blue-500/20 font-mono">
                  Sandbox Active
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400">
              Active Gemini Thought Partner: <span className="text-blue-300 font-semibold">{getModelInfo(selectedModel).name}</span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleStartNewSession}
            className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition-all shadow-md shadow-blue-500/20 flex items-center gap-1.5 cursor-pointer"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>New Session</span>
          </button>

          {onSelectTab && (
            <button
              onClick={() => onSelectTab('sessions')}
              className="px-3.5 py-2 rounded-xl border border-slate-800 hover:border-slate-700 bg-slate-950 text-slate-300 text-xs font-medium transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <Archive className="w-3.5 h-3.5 text-blue-400" />
              <span>Archive</span>
            </button>
          )}

          <button
            onClick={handleInspectToken}
            className="px-3.5 py-2 rounded-xl border border-slate-800 hover:border-slate-700 bg-slate-950 text-slate-300 text-xs font-medium transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <KeyRound className="w-3.5 h-3.5 text-emerald-400" />
            <span>Verify Bearer JWT</span>
          </button>
        </div>
      </div>

      {/* JWT Inspector Drawer */}
      {tokenPreview && (
        <div className="p-4 rounded-2xl bg-slate-900 border border-blue-500/30 space-y-2 animate-in fade-in shadow-xl">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-blue-400 flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Cryptographic Bearer Token Payload (Zero-Trust Verified)
            </span>
            <button
              onClick={() => setTokenPreview(null)}
              className="text-xs text-slate-400 hover:text-slate-200 cursor-pointer"
            >
              Dismiss
            </button>
          </div>
          <div className="p-3 bg-slate-950 rounded-xl text-[11px] font-mono text-slate-300 break-all border border-slate-800 max-h-24 overflow-y-auto">
            {tokenPreview}
          </div>
        </div>
      )}

      {/* API Error Toast Banner */}
      {apiError && (
        <div className="p-4 rounded-2xl bg-red-950/70 border border-red-500/40 text-red-200 text-xs flex items-center justify-between shadow-lg">
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
            <span>{apiError}</span>
          </div>
          <button
            onClick={() => setApiError(null)}
            className="text-xs text-red-400 hover:text-red-200 underline font-medium cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Main Grid: Cognitive Engine Architecture + Prompts + Session Chat */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column (5/12 on large screens): Cognitive Engine Telemetry + Synthesis */}
        <div className="lg:col-span-5 space-y-6">
          {/* Cognitive Engine Telemetry & Architecture Diagram */}
          <CognitiveEngineTelemetry
            blueprint={blueprint}
            onBlueprintChange={(newBp) => {
              setBlueprint(newBp);
              if (newBp === 'Brainstorm Catalyst') setTemperature(0.85);
              else if (newBp === 'Strategic Sprint') setTemperature(0.35);
              else setTemperature(0.55);
            }}
            temperature={temperature}
            onTemperatureChange={setTemperature}
            optimizationRoute={optimizationRoute}
            onOptimizationRouteChange={setOptimizationRoute}
            metrics={telemetryMetrics}
            onSelectPromptTemplate={(promptText) => setInputText(promptText)}
            isProcessing={isLoading}
            exchangeCount={messages.length}
          />

          {/* Cognitive Synthesis Snapshot Card */}
          <div className="p-5 rounded-3xl bg-[#161922] border border-[#232736] text-slate-200 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Database className="w-4 h-4 text-cyan-400" />
                <h3 className="text-sm font-bold text-white">Cognitive Synthesis</h3>
              </div>
              <button
                onClick={() => triggerSynthesis()}
                disabled={isSynthesizing || messages.length <= 1}
                title="Synthesize conversation insights"
                className="flex items-center gap-1 text-[10px] font-mono text-cyan-400 hover:text-cyan-300 px-2.5 py-1 rounded-lg bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/20 transition-colors cursor-pointer disabled:opacity-40"
              >
                <RefreshCw className={`w-3 h-3 ${isSynthesizing ? 'animate-spin' : ''}`} />
                <span>Synthesize</span>
              </button>
            </div>

            <div className="p-4 rounded-2xl bg-[#0f121a] border border-[#1f2330] space-y-3 text-xs">
              <p className="text-slate-300 leading-relaxed italic font-sans">
                &ldquo;{synthesis.summary}&rdquo;
              </p>
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                {synthesis.tags.map((tag, idx) => (
                  <span
                    key={idx}
                    className="px-2 py-0.5 rounded-md bg-[#1b2030] text-slate-300 text-[10px] font-mono border border-[#2b334a]"
                  >
                    {tag.startsWith('#') ? tag : `#${tag}`}
                  </span>
                ))}
                <span className="ml-auto text-[10px] font-mono text-emerald-400 font-semibold">
                  Clarity: +{(synthesis.sentimentScore * 100).toFixed(0)}%
                </span>
              </div>
              {synthesis.modelUsed && (
                <div className="text-[10px] font-mono text-slate-500 text-right">
                  Synthesizer: {synthesis.modelUsed}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column (7/12 on large screens): Proactive Prompts + Multi-turn Chat Workbench */}
        <div className="lg:col-span-7 space-y-6">
          {/* Proactive Blank Page Prompts Carousel / Pills */}
          <div className="p-4 sm:p-5 rounded-3xl bg-[#161922] border border-[#232736] text-slate-200 shadow-xl space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-blue-400" />
                <h3 className="text-xs sm:text-sm font-bold text-white">Proactive Thought Prompts</h3>
              </div>
              <button
                onClick={handleRefreshPrompts}
                disabled={isGeneratingPrompts}
                title="Generate fresh prompts via Gemini"
                className="flex items-center gap-1 text-[11px] font-mono text-blue-400 hover:text-blue-300 px-2.5 py-1 rounded-lg bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/30 transition-colors cursor-pointer disabled:opacity-50"
              >
                <RefreshCw className={`w-3 h-3 ${isGeneratingPrompts ? 'animate-spin' : ''}`} />
                <span>Refresh Prompts</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {prompts.map((p) => (
                <button
                  key={p.id}
                  onClick={() => handleSelectPrompt(p.promptText)}
                  className="text-left p-3 rounded-2xl bg-[#0f121a] hover:bg-[#151a27] border border-[#1f2330] hover:border-blue-500/40 transition-all group space-y-1 cursor-pointer flex flex-col justify-between"
                >
                  <div className="flex items-center justify-between text-[10px] font-mono text-blue-400 w-full">
                    <span className="px-1.5 py-0.2 rounded bg-blue-500/10 border border-blue-500/20 text-[9px]">
                      #{p.category}
                    </span>
                    <ArrowUpRight className="w-3 h-3 text-slate-500 group-hover:text-blue-400 transition-colors" />
                  </div>
                  <p className="text-[11px] text-slate-300 leading-snug font-sans line-clamp-3">
                    {p.promptText}
                  </p>
                </button>
              ))}
            </div>
          </div>

          {/* Multi-turn Chat Workbench */}
          <div className="flex flex-col h-[580px] rounded-3xl bg-[#161922] border border-[#232736] shadow-2xl overflow-hidden">
            {/* Session Header with single dedicated Model Selector beside the chat window */}
            <div className="px-5 py-3.5 border-b border-slate-800 bg-slate-950/90 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="h-2.5 w-2.5 rounded-full bg-emerald-500 animate-ping shrink-0" />
                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-white truncate">
                    {currentSessionTitle}
                  </h3>
                  <p className="text-[11px] text-slate-400 truncate">
                    {messages.length} Exchanges • Zero-Trust Encrypted
                  </p>
                </div>
              </div>

              {/* Model Switcher placed beside the chat window */}
              {onSelectModel && (
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-[11px] font-mono text-slate-400 hidden md:inline">
                    Model:
                  </span>
                  <ModelSelector
                    selectedModel={selectedModel}
                    onSelectModel={onSelectModel}
                    compact={true}
                  />
                </div>
              )}
            </div>

            {/* Message Stream */}
            <div className="flex-1 p-6 overflow-y-auto space-y-4">
              {messages.map((m) => {
                const isUser = m.role === 'user';
                const isSys = m.role === 'system';

                if (isSys) {
                  return (
                    <div
                      key={m.id}
                      className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 text-center text-xs text-slate-400 font-mono flex items-center justify-center gap-2"
                    >
                      <Info className="w-3.5 h-3.5 text-blue-400" />
                      <span>{m.content}</span>
                    </div>
                  );
                }

                const modelTag = m.modelUsed || selectedModel;
                const modelBadge = getModelInfo(modelTag);

                return (
                  <div
                    key={m.id}
                    className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} space-y-1`}
                  >
                    <div className="flex items-center gap-2 px-1 text-[11px] font-mono text-slate-400">
                      <span>{isUser ? user?.displayName || 'You' : 'Gemini Thought Partner'}</span>
                      {m.modelUsed && !isUser && (
                        <span className={`px-1.5 py-0.2 rounded border text-[9px] ${modelBadge.badgeColor}`}>
                          {modelBadge.shortName}
                        </span>
                      )}
                      <span>•</span>
                      <span>
                        {new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <div
                      className={`max-w-[85%] p-4 rounded-2xl text-xs sm:text-sm leading-relaxed ${
                        isUser
                          ? 'bg-blue-600 text-white font-medium rounded-tr-none shadow-md shadow-blue-500/10'
                          : 'bg-slate-900 border border-slate-700/60 text-slate-200 rounded-tl-none'
                      }`}
                    >
                      {m.content}
                    </div>
                  </div>
                );
              })}

              {/* Thinking / Streaming Indicator with live neural synapsing box */}
              {isLoading && (
                <div className="flex flex-col items-start space-y-1.5 animate-pulse">
                  <div className="flex items-center gap-2 px-1 text-[11px] font-mono text-slate-400">
                    <span>Gemini Thought Partner</span>
                    <span className="px-1.5 py-0.2 rounded bg-blue-500/10 text-blue-400 border border-blue-500/20 text-[9px]">
                      {getModelInfo(selectedModel).shortName}
                    </span>
                    <span className="text-[10px] text-cyan-400 font-mono flex items-center gap-1">
                      <Sparkles className="w-3 h-3 animate-spin" /> Thinking...
                    </span>
                  </div>
                  <div className="p-4 rounded-2xl bg-[#0f1422] border border-blue-500/40 text-slate-300 rounded-tl-none space-y-2 shadow-lg shadow-blue-500/10">
                    <div className="flex items-center gap-3">
                      <div className="relative">
                        <div className="w-3 h-3 rounded-full bg-blue-400 animate-ping absolute" />
                        <Loader2 className="w-4 h-4 text-blue-400 animate-spin relative z-10" />
                      </div>
                      <span className="text-xs font-mono text-cyan-200 font-medium">
                        Reflecting on cognitive context via {getModelInfo(selectedModel).name}...
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-[10px] font-mono text-slate-400 pl-7">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      <span>Vector bus active • Multi-pass semantic synthesis in progress</span>
                    </div>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Input Box */}
            <form
              onSubmit={handleSendMessage}
              className="p-4 border-t border-slate-800 bg-slate-950/90 flex items-center gap-3"
            >
              <button
                type="button"
                onClick={toggleMic}
                title={isListening ? 'Stop Recording' : 'Voice-to-Text Audio Journaling'}
                className={`p-3 rounded-xl border transition-all cursor-pointer ${
                  isListening
                    ? 'bg-red-500/20 border-red-500 text-red-400 animate-pulse'
                    : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-blue-400 hover:border-blue-500/30'
                }`}
              >
                {isListening ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
              </button>

              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder={
                  isListening
                    ? 'Listening via Web Speech API (transcribing reflections)...'
                    : 'Share a reflection, question, or thought with Gemini...'
                }
                className="flex-1 bg-slate-900 border border-slate-800 focus:border-blue-500/50 rounded-xl px-4 py-3 text-xs sm:text-sm text-slate-100 placeholder-slate-500 focus:outline-none transition-colors"
              />

              <button
                type="submit"
                disabled={!inputText.trim() || isLoading}
                className="px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-40 disabled:hover:bg-blue-600 text-white font-bold text-xs transition-colors flex items-center gap-1.5 cursor-pointer shadow-lg shadow-blue-500/20"
              >
                {isLoading ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <>
                    <span>Send</span>
                    <Send className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Account Selector & Identity Switcher Modal */}
      <AccountSelectorModal
        isOpen={isAccountModalOpen}
        onClose={() => setIsAccountModalOpen(false)}
      />
    </div>
  );
};
