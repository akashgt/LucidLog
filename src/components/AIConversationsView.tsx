import React, { useState, useRef, useEffect } from 'react';
import {
  Sparkles,
  Plus,
  Trash2,
  Send,
  Loader2,
  Copy,
  Check,
  Volume2,
  Sliders,
  X,
  MessageSquare,
  CornerDownLeft,
  Activity,
  Cpu,
  ChevronDown,
} from 'lucide-react';
import { AIConversation, ConversationMode, GeminiModelId, UserPreferences } from '../types/journal';
import { useAuth } from '../context/AuthContext';
import { useNeuralTelemetry } from '../context/NeuralTelemetryContext';
import { NeuralFlowVisualizer } from './NeuralFlowVisualizer';

interface AIConversationsViewProps {
  conversations: AIConversation[];
  activeConversationId: string | null;
  onSelectConversation: (id: string) => void;
  onCreateConversation: (mode?: ConversationMode) => Promise<string>;
  onDeleteConversation: (id: string) => Promise<void>;
  onClearConversationMessages: (id: string) => Promise<void>;
  selectedModel: GeminiModelId;
  preferences?: UserPreferences;
  onUpdatePreferences?: (pref: Partial<UserPreferences>) => Promise<void> | void;
}

const AVAILABLE_MODELS: { id: GeminiModelId; name: string; tag: string }[] = [
  { id: 'gemini-2.5-flash', name: 'Gemini 2.5 Flash', tag: 'Fast & High Quota' },
  { id: 'gemini-3.6-flash', name: 'Gemini 3.6 Flash', tag: 'Fast & Balanced' },
  { id: 'gemini-3.7-flash', name: 'Gemini 3.7 Flash', tag: 'Deep Reasoning' },
  { id: 'gemini-3.1-flash-lite', name: 'Gemini 3.1 Flash Lite', tag: 'Ultra Low Latency' },
  { id: 'gemini-flash-latest', name: 'Gemini Flash Latest', tag: 'Dynamic Alias' },
];

export const AIConversationsView: React.FC<AIConversationsViewProps> = ({
  conversations,
  activeConversationId,
  onSelectConversation,
  onCreateConversation,
  onDeleteConversation,
  onClearConversationMessages,
  selectedModel,
  preferences,
  onUpdatePreferences,
}) => {
  const { user, getIdToken } = useAuth();
  const { startInference, finishInference } = useNeuralTelemetry();
  const [currentModel, setCurrentModel] = useState<GeminiModelId>(selectedModel || 'gemini-3.6-flash');
  const [isModelDropdownOpen, setIsModelDropdownOpen] = useState(false);
  const [inputPrompt, setInputPrompt] = useState('');
  const [isLoadingReply, setIsLoadingReply] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showContextModal, setShowContextModal] = useState(false);
  const [showNeuralFlow, setShowNeuralFlow] = useState(false);
  const [contextCount, setContextCount] = useState<number>(3);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (selectedModel) {
      setCurrentModel(selectedModel);
    }
  }, [selectedModel]);

  const activeConv =
    conversations.find((c) => c.id === activeConversationId) || conversations[0];

  const modes: { id: ConversationMode; label: string; desc: string }[] = [
    { id: 'reflect', label: 'Inquiry', desc: 'Mindful Socratic inquiry' },
    { id: 'summarize', label: 'Summarize', desc: 'Distill core ideas & themes' },
    { id: 'brainstorm', label: 'Brainstorm', desc: 'Divergent lateral thinking' },
    { id: 'challenge', label: 'Challenge Me', desc: 'Test assumptions & logic' },
    { id: 'action_plan', label: 'Action Plan', desc: 'Structured step-by-step checklist' },
    { id: 'coach', label: 'Coach', desc: 'Executive accountability & drive' },
    { id: 'patterns', label: 'Find Patterns', desc: 'Detect recurring mental loops' },
  ];

  const currentMode = activeConv?.mode || 'reflect';

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeConv?.messages]);

  const handleSelectModel = (modelId: GeminiModelId) => {
    setCurrentModel(modelId);
    setIsModelDropdownOpen(false);
    onUpdatePreferences?.({ aiModel: modelId });
  };

  const handleSendMessage = async (customPrompt?: string) => {
    const textToSend = (customPrompt || inputPrompt).trim();
    if (!textToSend || !activeConv || isLoadingReply) return;

    setInputPrompt('');
    setIsLoadingReply(true);

    startInference(textToSend, currentModel);

    try {
      const token = await getIdToken();
      const res = await fetch(`/api/conversations/${activeConv.id}/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token || (user?.isDemo ? 'demo-jwt-token-for-' + user.uid : 'demo-jwt-token')}`,
        },
        body: JSON.stringify({
          prompt: textToSend,
          mode: activeConv.mode || 'reflect',
          model: currentModel,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        if (data.conversation) {
          activeConv.messages = data.conversation.messages;
        }
        finishInference({
          modelUsed: data.modelUsed || currentModel,
          promptTokens: data.promptTokens,
        });
      } else {
        finishInference({ modelUsed: currentModel });
      }
    } catch (err) {
      console.error('Failed to send conversation message:', err);
      finishInference({ modelUsed: currentModel });
    } finally {
      setIsLoadingReply(false);
    }
  };

  const handleModeChange = async (mode: ConversationMode) => {
    if (!activeConv) return;
    activeConv.mode = mode;
    activeConv.title = `LucidLog (${mode})`;
    try {
      const token = await getIdToken();
      await fetch('/api/conversations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token || (user?.isDemo ? 'demo-jwt-token-for-' + user.uid : 'demo-jwt-token')}`,
        },
        body: JSON.stringify({
          id: activeConv.id,
          title: activeConv.title,
          mode: activeConv.mode,
          contextRecentCount: contextCount,
        }),
      });
    } catch (err) {
      console.error('Failed to update mode:', err);
    }
  };

  const handleCopy = (content: string, id: string) => {
    navigator.clipboard.writeText(content);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleSpeak = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1.0;
      window.speechSynthesis.speak(utterance);
    }
  };

  const promptStarters = [
    "I've been feeling scattered with high-priority tasks.",
    'How can I break down cognitive friction in my workflow?',
    'Help me clarify strategic goals for this quarter.',
  ];

  const currentModelObj =
    AVAILABLE_MODELS.find((m) => m.id === currentModel) || AVAILABLE_MODELS[0];

  return (
    <div id="ai-conversations-container" className="space-y-4 pb-10">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 h-[calc(100vh-140px)] min-h-[580px]">
        {/* Left Column: Conversations List */}
        <div className="md:col-span-4 lg:col-span-3.5 rounded-xl bg-white dark:bg-[#111622] border border-zinc-200/90 dark:border-zinc-800/80 p-3.5 flex flex-col justify-between shadow-2xs">
          <div>
            <div className="flex items-center justify-between pb-2.5 border-b border-zinc-100 dark:border-zinc-800 px-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                Dialogues
              </span>
              <button
                id="create-new-conversation-btn"
                onClick={() => onCreateConversation('reflect')}
                title="Create New Conversation"
                className="p-1 rounded-md bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 hover:text-indigo-600 transition cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Conversation list items */}
            <div className="mt-2.5 space-y-1 overflow-y-auto max-h-[calc(100vh-280px)]">
              {conversations.map((conv) => {
                const isSelected = activeConv?.id === conv.id;
                return (
                  <div
                    key={conv.id}
                    onClick={() => onSelectConversation(conv.id)}
                    className={`p-2 rounded-lg text-xs font-medium flex items-center justify-between transition cursor-pointer group ${
                      isSelected
                        ? 'bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 font-semibold'
                        : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800/60'
                    }`}
                  >
                    <div className="flex items-center gap-2 truncate">
                      <MessageSquare className="w-3.5 h-3.5 shrink-0 opacity-60" />
                      <span className="truncate">{conv.title}</span>
                    </div>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteConversation(conv.id);
                      }}
                      className="opacity-0 group-hover:opacity-100 p-0.5 text-zinc-400 hover:text-red-500 rounded transition cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Bottom Context Settings Widget */}
          <div className="pt-2.5 border-t border-zinc-100 dark:border-zinc-800">
            <button
              onClick={() => setShowContextModal(true)}
              className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-zinc-50 dark:bg-zinc-800/60 hover:bg-zinc-100 text-zinc-600 dark:text-zinc-400 text-xs transition cursor-pointer"
            >
              <div className="flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5" />
                <span className="text-[11px]">Context: {contextCount} entries</span>
              </div>
              <span className="text-[10px] font-semibold text-indigo-600 dark:text-indigo-400">
                Adjust
              </span>
            </button>
          </div>
        </div>

        {/* Right Column: Main Chat Panel */}
        <div className="md:col-span-8 lg:col-span-8.5 rounded-xl bg-white dark:bg-[#111622] border border-zinc-200/90 dark:border-zinc-800/80 flex flex-col justify-between shadow-2xs overflow-hidden">
          {/* Top Chat Header */}
          <div className="px-4 py-3 border-b border-zinc-100 dark:border-zinc-800 flex items-center justify-between bg-zinc-50/60 dark:bg-zinc-900/40">
            <div>
              <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                {activeConv?.title || 'LucidLog Session'}
              </h2>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                Socratic exploration • Mode: {currentMode}
              </p>
            </div>

            <div className="flex items-center gap-2">
              {/* Model Switcher Dropdown */}
              <div className="relative">
                <button
                  onClick={() => setIsModelDropdownOpen(!isModelDropdownOpen)}
                  className="h-7 px-2.5 rounded-md bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-200 text-xs font-medium flex items-center gap-1.5 border border-zinc-200/80 dark:border-zinc-700/60 transition cursor-pointer"
                  title="Switch Gemini Model"
                >
                  <Cpu className="w-3 h-3 text-indigo-500" />
                  <span className="font-mono text-[11px] hidden sm:inline">
                    {currentModelObj.name}
                  </span>
                  <span className="font-mono text-[11px] sm:hidden">
                    {currentModel.replace('gemini-', '')}
                  </span>
                  <ChevronDown className="w-3 h-3 text-zinc-400" />
                </button>

                {isModelDropdownOpen && (
                  <div className="absolute right-0 top-full mt-1 w-56 bg-white dark:bg-zinc-800 rounded-xl border border-zinc-200 dark:border-zinc-700 shadow-xl p-1 z-50 space-y-1">
                    <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                      Switch Gemini Model
                    </div>
                    {AVAILABLE_MODELS.map((m) => {
                      const isSelected = currentModel === m.id;
                      return (
                        <button
                          key={m.id}
                          onClick={() => handleSelectModel(m.id)}
                          className={`w-full text-left px-2 py-1.5 rounded-lg text-xs flex items-center justify-between transition cursor-pointer ${
                            isSelected
                              ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 font-semibold'
                              : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-700/60'
                          }`}
                        >
                          <div>
                            <p className="font-mono">{m.name}</p>
                            <p className="text-[10px] text-zinc-400">{m.tag}</p>
                          </div>
                          {isSelected && (
                            <Check className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <button
                id="toggle-neural-flow-btn"
                onClick={() => setShowNeuralFlow(!showNeuralFlow)}
                className={`h-7 px-2.5 rounded-md text-xs font-mono flex items-center gap-1.5 border transition cursor-pointer ${
                  showNeuralFlow
                    ? 'bg-indigo-600 text-white border-indigo-500 shadow-2xs'
                    : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700 hover:bg-zinc-200 dark:hover:bg-zinc-700'
                }`}
              >
                <Activity className="w-3 h-3 text-cyan-400" />
                <span className="text-[10px] font-bold tracking-wider">FLUX</span>
              </button>

              <button
                id="clear-messages-btn"
                onClick={() => activeConv && onClearConversationMessages(activeConv.id)}
                className="text-[11px] text-zinc-500 hover:text-red-600 dark:text-zinc-400 dark:hover:text-red-400 px-2 py-1 rounded-md border border-zinc-200 dark:border-zinc-700 hover:border-red-300 transition cursor-pointer"
              >
                Clear
              </button>
            </div>
          </div>

          {/* Expandable Neural Flow Telemetry Inspector */}
          {showNeuralFlow && (
            <div className="p-3 border-b border-zinc-200 dark:border-zinc-800 bg-[#090d16] animate-in slide-in-from-top-2 duration-200 max-h-96 overflow-y-auto">
              <NeuralFlowVisualizer
                preferences={preferences}
                onUpdatePreferences={onUpdatePreferences}
                promptTokens={inputPrompt.length > 0 ? Math.ceil(inputPrompt.length / 4) : 48}
              />
            </div>
          )}

          {/* Mode Selector Tabs */}
          <div className="px-3 py-2 border-b border-zinc-100 dark:border-zinc-800 flex items-center gap-1.5 overflow-x-auto scrollbar-none bg-zinc-50/30 dark:bg-zinc-900/20">
            {modes.map((m) => {
              const isActive = currentMode === m.id;
              return (
                <button
                  key={m.id}
                  onClick={() => handleModeChange(m.id)}
                  title={m.desc}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium shrink-0 transition cursor-pointer ${
                    isActive
                      ? 'bg-indigo-600 text-white font-semibold shadow-2xs'
                      : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-700'
                  }`}
                >
                  {m.label}
                </button>
              );
            })}
          </div>

          {/* Chat Messages Body */}
          <div className="flex-1 p-4 overflow-y-auto space-y-3.5">
            {!activeConv || activeConv.messages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center max-w-md mx-auto space-y-4 py-6">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <h3 className="font-serif font-bold text-base text-zinc-900 dark:text-zinc-100">
                    Socratic Sounding Board
                  </h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
                    Explore complex dilemmas, challenge assumptions, and gain clarity in a private, encrypted session running on <span className="font-mono text-indigo-600 dark:text-indigo-400">{currentModel}</span>.
                  </p>
                </div>

                {/* Prompt Starters */}
                <div className="w-full space-y-1.5 pt-1">
                  <div className="text-[10px] uppercase tracking-wider font-bold text-zinc-400 text-left">
                    Suggested Inquiries:
                  </div>
                  {promptStarters.map((starter, i) => (
                    <button
                      key={i}
                      onClick={() => handleSendMessage(starter)}
                      className="w-full text-left p-2.5 rounded-lg bg-zinc-50 dark:bg-zinc-800/60 hover:bg-indigo-50 dark:hover:bg-indigo-950/30 border border-zinc-200/80 dark:border-zinc-700/80 text-xs font-medium text-zinc-700 dark:text-zinc-300 transition cursor-pointer flex items-center justify-between group"
                    >
                      <span>"{starter}"</span>
                      <CornerDownLeft className="w-3.5 h-3.5 text-zinc-400 group-hover:text-indigo-600 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              activeConv.messages.map((msg) => {
                const isUser = msg.role === 'user';
                return (
                  <div
                    key={msg.id}
                    className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-xl p-3 text-xs sm:text-sm leading-relaxed ${
                        isUser
                          ? 'bg-indigo-600 text-white rounded-tr-xs shadow-2xs'
                          : 'bg-zinc-100 dark:bg-zinc-800/90 text-zinc-900 dark:text-zinc-100 rounded-tl-xs space-y-2'
                      }`}
                    >
                      <div className="whitespace-pre-wrap">{msg.content}</div>

                      {!isUser && (
                        <div className="pt-2 border-t border-zinc-200/60 dark:border-zinc-700/60 flex items-center justify-between text-[10px] text-zinc-400">
                          <span className="font-mono uppercase">
                            {msg.model || currentModel}
                          </span>
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => handleSpeak(msg.content)}
                              title="Read Aloud"
                              className="hover:text-zinc-900 dark:hover:text-zinc-100 transition cursor-pointer"
                            >
                              <Volume2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleCopy(msg.content, msg.id)}
                              title="Copy Text"
                              className="hover:text-zinc-900 dark:hover:text-zinc-100 transition cursor-pointer"
                            >
                              {copiedId === msg.id ? (
                                <Check className="w-3.5 h-3.5 text-emerald-500" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })
            )}

            {isLoadingReply && (
              <div className="flex justify-start">
                <div className="max-w-[80%] rounded-xl p-3 bg-zinc-100 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 rounded-tl-xs flex items-center gap-2 text-xs text-zinc-500">
                  <Loader2 className="w-3.5 h-3.5 text-indigo-600 animate-spin" />
                  <span>Synthesizing response with {currentModel}...</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Bottom Chat Input Form */}
          <div className="p-3 border-t border-zinc-100 dark:border-zinc-800 bg-white dark:bg-[#111622]">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage();
              }}
              className="flex items-center gap-2"
            >
              <input
                id="conversation-chat-input"
                type="text"
                value={inputPrompt}
                onChange={(e) => setInputPrompt(e.target.value)}
                placeholder="Ask Gemini to explore your thoughts and gain clarity..."
                className="flex-1 h-9 px-3 text-xs sm:text-sm bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700/80 rounded-lg text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
              />

              <button
                type="submit"
                disabled={!inputPrompt.trim() || isLoadingReply}
                className="h-9 px-3 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white disabled:opacity-40 transition cursor-pointer shadow-xs flex items-center justify-center"
              >
                {isLoadingReply ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Adjust Context Modal */}
      {showContextModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="w-full max-w-md bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-5 shadow-xl space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between">
              <h3 className="font-serif font-bold text-base text-zinc-900 dark:text-zinc-100">
                Adjust Working Memory Context
              </h3>
              <button
                onClick={() => setShowContextModal(false)}
                className="p-1 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
              Select how many past LucidLog entries Gemini includes in its working memory for contextual partner inquiry:
            </p>

            <div className="grid grid-cols-4 gap-2">
              {[1, 3, 5, 10].map((num) => (
                <button
                  key={num}
                  onClick={() => setContextCount(num)}
                  className={`p-2.5 rounded-lg border text-center font-semibold text-xs transition cursor-pointer ${
                    contextCount === num
                      ? 'bg-indigo-50 dark:bg-indigo-950/60 border-indigo-500 text-indigo-700 dark:text-indigo-300'
                      : 'bg-zinc-50 dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300'
                  }`}
                >
                  {num} entries
                </button>
              ))}
            </div>

            <button
              onClick={() => setShowContextModal(false)}
              className="w-full h-9 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs transition cursor-pointer"
            >
              Save Configuration
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
