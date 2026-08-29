import React, { useState, useRef, useEffect } from 'react';
import { AVAILABLE_GEMINI_MODELS, getModelInfo } from '../services/geminiModels';
import { GeminiModelId } from '../types/journal';
import { Sparkles, ChevronDown, Check, Zap, Cpu, Flame, Layers } from 'lucide-react';

interface ModelSelectorProps {
  selectedModel: GeminiModelId;
  onSelectModel: (modelId: GeminiModelId) => void;
  compact?: boolean;
}

export const ModelSelector: React.FC<ModelSelectorProps> = ({
  selectedModel,
  onSelectModel,
  compact = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const activeModel = getModelInfo(selectedModel);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getModelIcon = (id: GeminiModelId) => {
    switch (id) {
      case 'gemini-3.1-flash-lite':
        return <Zap className="w-3.5 h-3.5 text-cyan-400" />;
      case 'gemini-3.7-flash':
        return <Cpu className="w-3.5 h-3.5 text-purple-400" />;
      case 'gemini-2.5-pro':
        return <Layers className="w-3.5 h-3.5 text-amber-400" />;
      case 'gemini-flash-latest':
        return <Flame className="w-3.5 h-3.5 text-indigo-400" />;
      case 'gemini-3.6-flash':
      default:
        return <Sparkles className="w-3.5 h-3.5 text-blue-400" />;
    }
  };

  return (
    <div className="relative inline-block text-left" ref={dropdownRef}>
      {compact ? (
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-700/70 hover:border-slate-600 text-xs text-slate-200 transition-all cursor-pointer shadow-sm shadow-black/40"
          title="Change active Gemini model"
        >
          <div className="flex items-center gap-1.5">
            {getModelIcon(selectedModel)}
            <span className="font-medium text-slate-200">{activeModel.shortName}</span>
          </div>
          <span className={`text-[10px] px-1.5 py-0.2 rounded border ${activeModel.badgeColor} hidden sm:inline-block`}>
            {activeModel.badge}
          </span>
          <ChevronDown className={`w-3 h-3 text-slate-400 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
        </button>
      ) : (
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center justify-between w-full gap-3 px-3.5 py-2.5 rounded-xl bg-slate-900/90 hover:bg-slate-850 border border-slate-700/80 hover:border-blue-500/50 text-left transition-all cursor-pointer shadow-md"
        >
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-slate-800/90 border border-slate-700 flex items-center justify-center shrink-0">
              {getModelIcon(selectedModel)}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-white">{activeModel.name}</span>
                <span className={`text-[10px] px-1.5 py-0.2 rounded border ${activeModel.badgeColor}`}>
                  {activeModel.badge}
                </span>
              </div>
              <p className="text-[10px] text-slate-400 truncate max-w-[200px]">
                {activeModel.latencyRating} • {activeModel.contextWindow}
              </p>
            </div>
          </div>
          <ChevronDown className={`w-3.5 h-3.5 text-slate-400 shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
        </button>
      )}

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl bg-slate-900 border border-slate-700/80 shadow-2xl shadow-black/80 z-50 p-2 space-y-1.5 animate-in fade-in zoom-in-95 duration-150 backdrop-blur-xl">
          <div className="px-3 py-2 border-b border-slate-800 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-white uppercase tracking-wider">Select Gemini Model</p>
              <p className="text-[10px] text-slate-400">Prioritized in resilient fallback ladder</p>
            </div>
            <span className="text-[10px] text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded-full border border-blue-500/20 font-mono">
              @google/genai
            </span>
          </div>

          <div className="space-y-1 max-h-[380px] overflow-y-auto pr-1">
            {AVAILABLE_GEMINI_MODELS.map((model) => {
              const isSelected = model.id === selectedModel;
              return (
                <div
                  key={model.id}
                  onClick={() => {
                    onSelectModel(model.id);
                    setIsOpen(false);
                  }}
                  className={`p-2.5 rounded-xl border transition-all cursor-pointer flex items-start justify-between gap-3 ${
                    isSelected
                      ? 'bg-blue-950/40 border-blue-500/60 shadow-inner'
                      : 'bg-slate-900/60 hover:bg-slate-800/80 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5 border ${
                      isSelected ? 'bg-blue-600/30 border-blue-400' : 'bg-slate-800 border-slate-700'
                    }`}>
                      {getModelIcon(model.id)}
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className={`text-xs font-semibold ${isSelected ? 'text-blue-200 font-bold' : 'text-slate-200'}`}>
                          {model.name}
                        </span>
                        <span className={`text-[9px] px-1.5 py-0.2 rounded border font-medium ${model.badgeColor}`}>
                          {model.badge}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 leading-snug">
                        {model.description}
                      </p>
                      <div className="flex items-center gap-2 text-[10px] text-slate-400 flex-wrap pt-0.5">
                        <span className="text-slate-300 font-mono">⚡ {model.latencyRating}</span>
                        <span>•</span>
                        <span className="text-slate-300 font-mono">{model.contextWindow}</span>
                      </div>
                    </div>
                  </div>

                  {isSelected && (
                    <div className="w-5 h-5 rounded-full bg-blue-500 text-white flex items-center justify-center shrink-0 mt-1">
                      <Check className="w-3 h-3 stroke-[3]" />
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="px-3 py-2 bg-slate-950/70 rounded-xl border border-slate-800 text-[10px] text-slate-400 flex items-center justify-between">
            <span>Resilient Failover: Enabled</span>
            <span className="text-emerald-400 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              High Availability
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
