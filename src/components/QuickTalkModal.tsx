import React, { useState, useRef, useEffect } from 'react';
import {
  Sparkles,
  X,
  Send,
  Loader2,
  Volume2,
  Copy,
  Check,
  CornerDownLeft,
  BookmarkPlus,
  Cpu,
  ChevronDown,
  RotateCcw,
} from 'lucide-react';
import { ConversationMode, ConversationMessage, GeminiModelId } from '../types/journal';
import { useAuth } from '../context/AuthContext';
import { useNeuralTelemetry } from '../context/NeuralTelemetryContext';

interface QuickTalkModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveAsJournal: (title: string, content: string) => void;
  selectedModel: GeminiModelId;
  onModelChange?: (model: GeminiModelId) => void;
}

const AVAILABLE_MODELS: { id: GeminiModelId; name: string; tag: string }[] = [
  { id: 'gemini-2.5-flash', name: 'Gemini 2.5 Flash', tag: 'Fast & High Quota' },
  { id: 'gemini-3.6-flash', name: 'Gemini 3.6 Flash', tag: 'Fast & Balanced' },
  { id: 'gemini-3.7-flash', name: 'Gemini 3.7 Flash', tag: 'Deep Reasoning' },
  { id: 'gemini-3.1-flash-lite', name: 'Gemini 3.1 Flash Lite', tag: 'Ultra Low Latency' },
  { id: 'gemini-flash-latest', name: 'Gemini Flash Latest', tag: 'Dynamic Alias' },
];

export const QuickTalkModal: React.FC<QuickTalkModalProps> = ({
  isOpen,
  onClose,
  onSaveAsJournal,
  selectedModel,
  onModelChange,
}) => {
  const { user, getIdToken } = useAuth();
  const { startInference, finishInference } = useNeuralTelemetry();
  const [activeModel, setActiveModel] = useState<GeminiModelId>(selectedModel || 'gemini-3.6-flash');
  const [isModelDropdownOpen, setIsModelDropdownOpen] = useState(false);
  const [mode, setMode] = useState<ConversationMode>('reflect');
  const [messages, setMessages] = useState<ConversationMessage[]>([]);
  const [inputPrompt, setInputPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (selectedModel) {
      setActiveModel(selectedModel);
    }
  }, [selectedModel]);

  const modes: { id: ConversationMode; label: string }[] = [
    { id: 'reflect', label: 'Inquiry' },
    { id: 'summarize', label: 'Summarize' },
    { id: 'brainstorm', label: 'Brainstorm' },
    { id: 'challenge', label: 'Challenge Me' },
    { id: 'action_plan', label: 'Action Plan' },
    { id: 'coach', label: 'Coach' },
    { id: 'patterns', label: 'Find Patterns' },
  ];

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  if (!isOpen) return null;

  const handleSelectModel = (modelId: GeminiModelId) => {
    setActiveModel(modelId);
    setIsModelDropdownOpen(false);
    onModelChange?.(modelId);
  };

  const handleSendMessage = async (customPrompt?: string) => {
    const text = (customPrompt || inputPrompt).trim();
    if (!text || isLoading) return;

    const userMsg: ConversationMessage = {
      id: `msg_${Date.now()}_u`,
      role: 'user',
      content: text,
      timestamp: Date.now(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputPrompt('');
    setIsLoading(true);

    // Trigger real-time telemetry animation & FLUX tracking
    startInference(text, activeModel);

    try {
      const token = await getIdToken();
      const res = await fetch('/api/conversations/quick/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token || (user?.isDemo ? 'demo-jwt-token-for-' + user.uid : 'demo-jwt-token')}`,
        },
        body: JSON.stringify({
          prompt: text,
          mode,
          model: activeModel,
          history: messages,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        const replyText =
          data.reply ||
          data.text ||
          data.message?.content ||
          'I am listening closely. What else is on your mind regarding this?';

        const modelUsed = data.modelUsed || data.model || activeModel;

        const aiMsg: ConversationMessage = {
          id: `msg_${Date.now()}_a`,
          role: 'model',
          content: replyText,
          timestamp: Date.now(),
          model: modelUsed,
        };
        setMessages((prev) => [...prev, aiMsg]);
        finishInference({
          modelUsed,
          promptTokens: data.promptTokens,
        });
      } else {
        const errData = await res.json().catch(() => ({}));
        const errText = errData.error || `Server responded with status ${res.status}`;
        const errorMsg: ConversationMessage = {
          id: `msg_${Date.now()}_a`,
          role: 'model',
          content: `I encountered an unexpected issue while communicating with Gemini (${errText}). Please send your thought once more or select another model from the dropdown.`,
          timestamp: Date.now(),
          model: `${activeModel} (Notice)`,
        };
        setMessages((prev) => [...prev, errorMsg]);
        finishInference({ modelUsed: activeModel });
      }
    } catch (networkErr: any) {
      const errorMsg: ConversationMessage = {
        id: `msg_${Date.now()}_a`,
        role: 'model',
        content: `Network connection issue (${networkErr?.message || 'Request timed out'}). Please check your connection and try sending your thought again.`,
        timestamp: Date.now(),
        model: `${activeModel} (Notice)`,
      };
      setMessages((prev) => [...prev, errorMsg]);
      finishInference({ modelUsed: activeModel });
    } finally {
      setIsLoading(false);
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

  const handleSaveToJournal = () => {
    if (messages.length === 0) return;
    const conversationTranscript = messages
      .map((m) => `${m.role === 'user' ? 'You' : 'Gemini'}: ${m.content}`)
      .join('\n\n');
    onSaveAsJournal(`Socratic Dialogue (${mode})`, conversationTranscript);
    onClose();
  };

  const handleClearMessages = () => {
    setMessages([]);
  };

  const currentModelObj =
    AVAILABLE_MODELS.find((m) => m.id === activeModel) || AVAILABLE_MODELS[0];

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
      <div className="w-full max-w-2xl h-[85vh] max-h-[680px] bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 flex flex-col justify-between shadow-2xl overflow-hidden animate-in fade-in zoom-in-95">
        {/* Top Header */}
        <div className="p-3.5 sm:p-4 border-b border-zinc-100 dark:border-zinc-800 flex items-center justify-between bg-zinc-50/50 dark:bg-zinc-800/40">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-serif font-bold text-zinc-900 dark:text-zinc-100">
                Talk with Gemini
              </h2>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                Socratic sounding board & cognitive thought partner
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Real-time Model Selector Switcher */}
            <div className="relative">
              <button
                onClick={() => setIsModelDropdownOpen(!isModelDropdownOpen)}
                className="h-8 px-2.5 rounded-lg bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-200 text-xs font-medium flex items-center gap-1.5 border border-zinc-200/80 dark:border-zinc-700/60 transition cursor-pointer"
                title="Switch Gemini Model"
              >
                <Cpu className="w-3.5 h-3.5 text-indigo-500" />
                <span className="font-mono text-[11px] hidden sm:inline">
                  {currentModelObj.name}
                </span>
                <span className="font-mono text-[11px] sm:hidden">
                  {activeModel.replace('gemini-', '')}
                </span>
                <ChevronDown className="w-3 h-3 text-zinc-400" />
              </button>

              {isModelDropdownOpen && (
                <div className="absolute right-0 top-full mt-1.5 w-60 bg-white dark:bg-zinc-800 rounded-xl border border-zinc-200 dark:border-zinc-700 shadow-xl p-1.5 z-50 space-y-1">
                  <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                    Switch Gemini Model
                  </div>
                  {AVAILABLE_MODELS.map((m) => {
                    const isSelected = activeModel === m.id;
                    return (
                      <button
                        key={m.id}
                        onClick={() => handleSelectModel(m.id)}
                        className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs flex items-center justify-between transition cursor-pointer ${
                          isSelected
                            ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 font-semibold'
                            : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-700/60'
                        }`}
                      >
                        <div>
                          <p className="font-mono">{m.name}</p>
                          <p className="text-[10px] text-zinc-400">{m.tag}</p>
                        </div>
                        {isSelected && <Check className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {messages.length > 0 && (
              <>
                <button
                  onClick={handleClearMessages}
                  title="Clear Chat"
                  className="p-1.5 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 rounded-lg cursor-pointer transition"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>

                <button
                  onClick={handleSaveToJournal}
                  className="hidden sm:flex items-center gap-1.5 h-8 px-2.5 rounded-lg bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 text-xs font-semibold hover:bg-indigo-100 transition cursor-pointer"
                >
                  <BookmarkPlus className="w-3.5 h-3.5" />
                  <span>Save Entry</span>
                </button>
              </>
            )}

            <button
              onClick={onClose}
              className="p-1 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 rounded-lg cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Mode Selector */}
        <div className="px-4 py-2 border-b border-zinc-100 dark:border-zinc-800 flex items-center gap-1.5 overflow-x-auto scrollbar-none bg-zinc-50/30 dark:bg-zinc-900">
          {modes.map((m) => {
            const isActive = mode === m.id;
            return (
              <button
                key={m.id}
                onClick={() => setMode(m.id)}
                className={`px-2.5 py-1 rounded-md text-xs font-medium shrink-0 transition cursor-pointer ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-2xs'
                    : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-700'
                }`}
              >
                {m.label}
              </button>
            );
          })}
        </div>

        {/* Messages Body */}
        <div className="flex-1 p-4 overflow-y-auto space-y-3.5">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center max-w-sm mx-auto space-y-3.5 py-4">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                <Sparkles className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h3 className="font-semibold text-sm text-zinc-900 dark:text-zinc-100">
                  How can I support your thinking today?
                </h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
                  Start with any thought, decision, or dilemma — running on <span className="font-mono font-medium text-indigo-600 dark:text-indigo-400">{activeModel}</span>.
                </p>
              </div>

              <div className="w-full space-y-1.5 pt-1">
                {[
                  "I'm feeling overwhelmed with priorities.",
                  'Help me reframe an obstacle into an opportunity.',
                  'What questions should I ask myself right now?',
                ].map((starter, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSendMessage(starter)}
                    className="w-full text-left p-2.5 rounded-lg bg-zinc-50 dark:bg-zinc-800/60 hover:bg-indigo-50/70 dark:hover:bg-indigo-950/30 border border-zinc-200/70 dark:border-zinc-700/60 text-xs font-medium text-zinc-800 dark:text-zinc-200 transition cursor-pointer flex items-center justify-between group"
                  >
                    <span>"{starter}"</span>
                    <CornerDownLeft className="w-3.5 h-3.5 text-zinc-400 group-hover:text-indigo-600 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg) => {
              const isUser = msg.role === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-xl p-3 text-xs sm:text-sm leading-relaxed ${
                      isUser
                        ? 'bg-indigo-600 text-white shadow-2xs'
                        : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 space-y-2'
                    }`}
                  >
                    <div className="whitespace-pre-wrap">{msg.content}</div>

                    {!isUser && (
                      <div className="pt-2 border-t border-zinc-200/60 dark:border-zinc-700/60 flex items-center justify-between text-[10px] text-zinc-400">
                        <span className="font-mono uppercase">{msg.model || activeModel}</span>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleSpeak(msg.content)}
                            title="Read Aloud"
                            className="hover:text-zinc-700 dark:hover:text-zinc-200 transition cursor-pointer"
                          >
                            <Volume2 className="w-3 h-3" />
                          </button>
                          <button
                            onClick={() => handleCopy(msg.content, msg.id)}
                            title="Copy Text"
                            className="hover:text-zinc-700 dark:hover:text-zinc-200 transition cursor-pointer"
                          >
                            {copiedId === msg.id ? (
                              <Check className="w-3 h-3 text-emerald-500" />
                            ) : (
                              <Copy className="w-3 h-3" />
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

          {isLoading && (
            <div className="flex justify-start">
              <div className="max-w-[80%] rounded-xl p-3 bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 flex items-center gap-2 text-xs">
                <Loader2 className="w-3.5 h-3.5 text-indigo-600 animate-spin" />
                <span>Gemini is synthesizing thoughts...</span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="p-3 border-t border-zinc-100 dark:border-zinc-800 bg-white dark:bg-zinc-900">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              value={inputPrompt}
              onChange={(e) => setInputPrompt(e.target.value)}
              placeholder="Ask Gemini or share a stream of consciousness..."
              className="flex-1 h-9 px-3 text-xs sm:text-sm bg-zinc-50 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700 rounded-lg text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/30"
            />
            <button
              type="submit"
              disabled={!inputPrompt.trim() || isLoading}
              className="h-9 px-3 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white disabled:opacity-40 transition cursor-pointer shadow-xs"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
