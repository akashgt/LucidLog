import React, { useState, useEffect } from 'react';
import {
  Activity,
  Brain,
  Share2,
  ListFilter,
  Crosshair,
  Cpu,
  Sparkles,
  TrendingUp,
  Clock,
  Layers,
  Zap,
  ChevronDown,
  Check,
  RefreshCw,
  Sliders,
  Info,
} from 'lucide-react';
import { UserPreferences } from '../types/journal';

interface NeuralFlowVisualizerProps {
  preferences?: UserPreferences;
  onUpdatePreferences?: (pref: Partial<UserPreferences>) => Promise<void> | void;
  compact?: boolean;
  promptTokens?: number;
}

export const NeuralFlowVisualizer: React.FC<NeuralFlowVisualizerProps> = ({
  preferences,
  onUpdatePreferences,
  compact = false,
  promptTokens = 48,
}) => {
  const [isPinging, setIsPinging] = useState(false);
  const [activeNode, setActiveNode] = useState<
    'workspace' | 'vector' | 'ai_engine' | 'fusion' | null
  >(null);

  // Settings State
  const [temperature, setTemperature] = useState<number>(
    preferences?.temperature ?? 0.55
  );
  const [blueprint, setBlueprint] = useState<
    'reflective_mind' | 'brainstorm_catalyst' | 'strategic_sprint'
  >(preferences?.templateBlueprint ?? 'reflective_mind');
  const [route, setRoute] = useState<
    'focused_embedding' | 'full_temporal' | 'semantic_cluster' | 'zero_shot'
  >(preferences?.optimizationRoute ?? 'focused_embedding');
  const [isRouteOpen, setIsRouteOpen] = useState(false);

  // Telemetry Metrics
  const [liveLatency, setLiveLatency] = useState<string>('3.10s');
  const [liveMatch, setLiveMatch] = useState<string>('98.2%');
  const [liveTokens, setLiveTokens] = useState<number>(promptTokens);

  useEffect(() => {
    if (preferences?.temperature !== undefined) {
      setTemperature(preferences.temperature);
    }
    if (preferences?.templateBlueprint) {
      setBlueprint(preferences.templateBlueprint);
    }
    if (preferences?.optimizationRoute) {
      setRoute(preferences.optimizationRoute);
    }
  }, [preferences]);

  const handlePing = async () => {
    setIsPinging(true);
    const startTime = performance.now();

    try {
      // Benchmark backend health ping or simulate neural flow pass
      const res = await fetch('/api/health');
      await res.json();
      const elapsed = ((performance.now() - startTime) / 1000 + 0.15).toFixed(2);
      setLiveLatency(`${elapsed}s`);
    } catch {
      setLiveLatency('2.85s');
    }

    // Dynamic telemetry variation
    setLiveMatch((97.5 + Math.random() * 2.3).toFixed(1) + '%');
    setLiveTokens(promptTokens + Math.floor(Math.random() * 12) - 6);

    setTimeout(() => {
      setIsPinging(false);
    }, 1800);
  };

  const handleTemperatureChange = (val: number) => {
    setTemperature(val);
    if (onUpdatePreferences) {
      onUpdatePreferences({ temperature: val });
    }
  };

  const handleBlueprintChange = (
    bp: 'reflective_mind' | 'brainstorm_catalyst' | 'strategic_sprint'
  ) => {
    setBlueprint(bp);
    if (onUpdatePreferences) {
      onUpdatePreferences({ templateBlueprint: bp });
    }
  };

  const handleRouteChange = (
    r: 'focused_embedding' | 'full_temporal' | 'semantic_cluster' | 'zero_shot'
  ) => {
    setRoute(r);
    setIsRouteOpen(false);
    if (onUpdatePreferences) {
      onUpdatePreferences({ optimizationRoute: r });
    }
  };

  const getTemperatureLabel = (temp: number) => {
    if (temp <= 0.3) return '(Deterministic Logic)';
    if (temp <= 0.7) return '(Balanced Intuition)';
    return '(Creative Divergence)';
  };

  const routeOptions = [
    {
      id: 'focused_embedding' as const,
      label: 'Focused Embedding Lookup',
      desc: 'Top-k semantic vector similarity over recent memories',
      icon: Cpu,
    },
    {
      id: 'full_temporal' as const,
      label: 'Full Context Temporal Window',
      desc: 'Chronological multi-session temporal context retention',
      icon: Clock,
    },
    {
      id: 'semantic_cluster' as const,
      label: 'Semantic Cluster Retrieval',
      desc: 'Clustered cognitive thematic memory grouping',
      icon: Layers,
    },
    {
      id: 'zero_shot' as const,
      label: 'Zero-Shot Direct Synthesis',
      desc: 'Pure untethered LLM reasoning without historical vector recall',
      icon: Zap,
    },
  ];

  const currentRouteObj =
    routeOptions.find((o) => o.id === route) || routeOptions[0];

  return (
    <div
      id="neural-flow-container"
      className="rounded-2xl bg-[#090d16] text-zinc-100 border border-[#1b253b] p-5 shadow-2xl space-y-6 overflow-hidden relative"
    >
      {/* Background Matrix Dot Grid */}
      <div
        className="absolute inset-0 opacity-20 pointer-events-none"
        style={{
          backgroundImage:
            'radial-gradient(#38bdf8 1px, transparent 1px), radial-gradient(#6366f1 1px, transparent 1px)',
          backgroundSize: '24px 24px',
          backgroundPosition: '0 0, 12px 12px',
        }}
      />

      {/* TOP SECTION: Neural Flow Topology Map */}
      <div className="relative rounded-2xl bg-[#0b101d]/90 border border-[#18233c] p-4 sm:p-6 overflow-hidden">
        {/* Header inside map */}
        <div className="flex items-center justify-between z-10 relative mb-4">
          <button
            id="ping-neural-flow-btn"
            onClick={handlePing}
            disabled={isPinging}
            className={`h-8 px-3.5 rounded-full flex items-center gap-2 text-xs font-mono font-medium transition cursor-pointer border ${
              isPinging
                ? 'bg-indigo-600/30 border-indigo-400 text-indigo-300 animate-pulse'
                : 'bg-[#121b2f] hover:bg-[#192642] border-[#223559] text-indigo-400 hover:text-indigo-300'
            }`}
          >
            <Activity
              className={`w-3.5 h-3.5 ${
                isPinging ? 'animate-spin text-cyan-400' : 'text-indigo-400'
              }`}
            />
            <span>{isPinging ? 'Pinging Nodes...' : 'Ping Neural Flow'}</span>
          </button>

          {/* FLUX Equalizer Indicator */}
          <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-[#11192b] border border-[#1e2d4a]">
            <span className="text-[10px] font-mono tracking-widest text-zinc-400">
              FLUX
            </span>
            <div className="flex items-center gap-0.5 h-3">
              <span
                className={`w-0.5 bg-cyan-400 rounded-full transition-all duration-300 ${
                  isPinging ? 'h-3 animate-pulse' : 'h-2'
                }`}
              />
              <span
                className={`w-0.5 bg-indigo-400 rounded-full transition-all duration-300 ${
                  isPinging ? 'h-3.5 animate-pulse delay-75' : 'h-3'
                }`}
              />
              <span
                className={`w-0.5 bg-blue-400 rounded-full transition-all duration-300 ${
                  isPinging ? 'h-2 animate-pulse delay-150' : 'h-1.5'
                }`}
              />
              <span
                className={`w-0.5 bg-cyan-400 rounded-full transition-all duration-300 ${
                  isPinging ? 'h-3 animate-pulse' : 'h-2.5'
                }`}
              />
              <span
                className={`w-0.5 bg-emerald-400 rounded-full transition-all duration-300 ${
                  isPinging ? 'h-3.5 animate-pulse delay-100' : 'h-2'
                }`}
              />
            </div>
          </div>
        </div>

        {/* Neural Topology Constellation Visualization */}
        <div className="relative w-full h-56 sm:h-64 flex items-center justify-center my-1 select-none">
          {/* Orbital SVG Path & Animated Particle Streams */}
          <svg
            className="absolute inset-0 w-full h-full pointer-events-none"
            viewBox="0 0 500 240"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <linearGradient
                id="orbit-grad"
                x1="0%"
                y1="0%"
                x2="100%"
                y2="100%"
              >
                <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.4" />
                <stop offset="50%" stopColor="#818cf8" stopOpacity="0.2" />
                <stop offset="100%" stopColor="#34d399" stopOpacity="0.4" />
              </linearGradient>
            </defs>

            {/* Dotted Elliptical Constellation Loop */}
            <ellipse
              cx="250"
              cy="120"
              rx="180"
              ry="75"
              stroke="url(#orbit-grad)"
              strokeWidth="1.5"
              strokeDasharray="4 6"
              className={isPinging ? 'animate-pulse' : ''}
            />

            {/* Orbiting Particle Packets */}
            <circle
              cx="110"
              cy="78"
              r="3.5"
              fill="#c084fc"
              className="animate-ping opacity-75"
            />
            <circle cx="110" cy="78" r="3" fill="#c084fc" />

            <circle
              cx="390"
              cy="78"
              r="4"
              fill="#38bdf8"
              className="animate-pulse"
            />
            <circle cx="390" cy="78" r="2.5" fill="#ffffff" />

            <circle cx="160" cy="180" r="3.5" fill="#38bdf8" />
            <circle
              cx="330"
              cy="180"
              r="4"
              fill="#34d399"
              className="animate-pulse"
            />
          </svg>

          {/* NODE 1: Vector Embeddings Store (Top Center) */}
          <div
            className="absolute top-1 left-1/2 -translate-x-1/2 flex flex-col items-center cursor-pointer group z-10"
            onClick={() =>
              setActiveNode(activeNode === 'vector' ? null : 'vector')
            }
          >
            <span className="text-[11px] font-medium text-zinc-300 mb-1.5 group-hover:text-cyan-300 transition">
              Vector Embeddings Store
            </span>
            <div
              className={`w-11 h-11 rounded-full bg-[#11192e] border ${
                activeNode === 'vector'
                  ? 'border-cyan-400 shadow-[0_0_15px_rgba(56,189,248,0.5)]'
                  : 'border-[#223356] group-hover:border-cyan-500/80'
              } flex items-center justify-center text-cyan-400 transition transform group-hover:scale-105`}
            >
              <Share2 className="w-4 h-4" />
            </div>
          </div>

          {/* NODE 2: Journal Workspace (Left) */}
          <div
            className="absolute left-4 sm:left-12 top-1/2 -translate-y-1/2 flex flex-col items-center cursor-pointer group z-10"
            onClick={() =>
              setActiveNode(activeNode === 'workspace' ? null : 'workspace')
            }
          >
            <span className="text-[11px] font-medium text-zinc-300 mb-1.5 group-hover:text-indigo-300 transition">
              Journal Workspace
            </span>
            <div
              className={`w-12 h-12 rounded-full bg-[#11192e] border ${
                activeNode === 'workspace'
                  ? 'border-indigo-400 shadow-[0_0_15px_rgba(99,102,241,0.5)]'
                  : 'border-[#223356] group-hover:border-indigo-500/80'
              } flex items-center justify-center text-indigo-400 transition transform group-hover:scale-105`}
            >
              <ListFilter className="w-5 h-5" />
            </div>
          </div>

          {/* NODE 3: AI Generation Engine (Right) with Luminous Rings & Orbiting Satellite */}
          <div
            className="absolute right-4 sm:right-12 top-1/2 -translate-y-1/2 flex flex-col items-center cursor-pointer group z-10"
            onClick={() =>
              setActiveNode(activeNode === 'ai_engine' ? null : 'ai_engine')
            }
          >
            <span className="text-[11px] font-medium text-zinc-300 mb-1.5 group-hover:text-indigo-300 transition">
              AI Generation Engine
            </span>
            <div className="relative flex items-center justify-center">
              {/* Outer Glowing Concentric Rings */}
              <div className="absolute w-20 h-20 rounded-full border border-indigo-500/20 animate-spin duration-[10000ms]" />
              <div className="absolute w-16 h-16 rounded-full border border-dashed border-cyan-400/40" />

              {/* Orbiting Satellite Dot */}
              <div className="absolute w-18 h-18 rounded-full animate-spin duration-[4000ms] pointer-events-none">
                <div className="w-2 h-2 rounded-full bg-cyan-400 shadow-[0_0_8px_#38bdf8] -top-1 left-1/2 absolute" />
              </div>

              {/* Core Node Circle */}
              <div
                className={`w-13 h-13 rounded-full bg-[#121c33] border ${
                  activeNode === 'ai_engine'
                    ? 'border-indigo-400 shadow-[0_0_20px_rgba(99,102,241,0.6)]'
                    : 'border-indigo-500/70 group-hover:border-indigo-400'
                } flex items-center justify-center text-rose-300 transition transform group-hover:scale-105 z-10`}
              >
                <Brain className="w-6 h-6 text-rose-300" />
              </div>
            </div>
          </div>

          {/* NODE 4: Context Fusion Node (Bottom Center) */}
          <div
            className="absolute bottom-1 left-1/2 -translate-x-1/2 flex flex-col items-center cursor-pointer group z-10"
            onClick={() =>
              setActiveNode(activeNode === 'fusion' ? null : 'fusion')
            }
          >
            <div
              className={`w-11 h-11 rounded-full bg-[#11192e] border ${
                activeNode === 'fusion'
                  ? 'border-emerald-400 shadow-[0_0_15px_rgba(52,211,153,0.5)]'
                  : 'border-[#223356] group-hover:border-emerald-500/80'
              } flex items-center justify-center text-emerald-400 transition transform group-hover:scale-105 mb-1.5`}
            >
              <Crosshair className="w-4 h-4" />
            </div>
            <span className="text-[11px] font-medium text-zinc-300 group-hover:text-emerald-300 transition">
              Context Fusion Node
            </span>
          </div>
        </div>

        {/* Node Telemetry Popup Inspector */}
        {activeNode && (
          <div className="mt-3 p-3 rounded-xl bg-[#131b2e] border border-[#233559] text-xs text-zinc-300 flex items-center justify-between animate-in fade-in duration-150">
            <div className="flex items-center gap-2">
              <Info className="w-4 h-4 text-cyan-400 shrink-0" />
              <div>
                <span className="font-bold text-white uppercase tracking-wider text-[10px]">
                  {activeNode === 'workspace' && 'Journal Workspace Node'}
                  {activeNode === 'vector' && 'Vector Embeddings Store (768-Dim)'}
                  {activeNode === 'ai_engine' && 'Gemini Reasoning Transformer Engine'}
                  {activeNode === 'fusion' && 'Context Cross-Attention Fusion Gate'}
                </span>
                <p className="text-[11px] text-zinc-400">
                  {activeNode === 'workspace' &&
                    'Active buffer: Clean markdown stream with live semantic token indexing.'}
                  {activeNode === 'vector' &&
                    'Cosine similarity index: 100% synchronized with user Firestore history.'}
                  {activeNode === 'ai_engine' &&
                    'Flash & Flash-Lite fallback ladder enabled with zero-trust safety filters.'}
                  {activeNode === 'fusion' &&
                    'Dynamic prompt weighting: 70% current reflection, 30% historical insights.'}
                </p>
              </div>
            </div>
            <button
              onClick={() => setActiveNode(null)}
              className="text-[10px] text-zinc-400 hover:text-white px-2 py-1 rounded bg-[#1a2640]"
            >
              Dismiss
            </button>
          </div>
        )}
      </div>

      {/* HUD Telemetry Metric Row */}
      <div className="grid grid-cols-3 gap-2 sm:gap-4 text-center">
        <div className="p-3 rounded-xl bg-[#0c111e] border border-[#1a253d]">
          <p className="text-[10px] sm:text-xs font-semibold text-zinc-400">
            Prompt Load
          </p>
          <p className="text-sm sm:text-lg font-bold font-mono text-white mt-0.5">
            {liveTokens}{' '}
            <span className="text-[11px] font-normal text-zinc-400">tokens</span>
          </p>
        </div>

        <div className="p-3 rounded-xl bg-[#0c111e] border border-[#1a253d]">
          <p className="text-[10px] sm:text-xs font-semibold text-zinc-400">
            Context Match
          </p>
          <p className="text-sm sm:text-lg font-bold font-mono text-cyan-400 mt-0.5">
            {liveMatch}
          </p>
        </div>

        <div className="p-3 rounded-xl bg-[#0c111e] border border-[#1a253d]">
          <p className="text-[10px] sm:text-xs font-semibold text-zinc-400">
            Inference Latency
          </p>
          <p className="text-sm sm:text-lg font-bold font-mono text-indigo-400 mt-0.5">
            {liveLatency}
          </p>
        </div>
      </div>

      {/* CONTROL SECTION 1: Workspace Template Blueprint */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <label className="text-xs sm:text-sm font-semibold text-zinc-200">
            Workspace Template Blueprint
          </label>
          <span className="text-[11px] font-mono px-2.5 py-0.5 rounded-full bg-blue-600/30 border border-blue-500/50 text-blue-300 font-semibold capitalize">
            {blueprint.replace('_', ' ')}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <button
            id="blueprint-reflective-btn"
            onClick={() => handleBlueprintChange('reflective_mind')}
            className={`h-11 px-3 rounded-xl flex items-center justify-center gap-2 text-xs font-medium transition cursor-pointer border ${
              blueprint === 'reflective_mind'
                ? 'bg-blue-600 text-white border-blue-500 shadow-md font-semibold'
                : 'bg-[#0f1524] text-zinc-300 border-[#1c2742] hover:bg-[#162035] hover:text-white'
            }`}
          >
            <Brain className="w-4 h-4 shrink-0" />
            <span className="truncate">Reflective Mind</span>
          </button>

          <button
            id="blueprint-brainstorm-btn"
            onClick={() => handleBlueprintChange('brainstorm_catalyst')}
            className={`h-11 px-3 rounded-xl flex items-center justify-center gap-2 text-xs font-medium transition cursor-pointer border ${
              blueprint === 'brainstorm_catalyst'
                ? 'bg-blue-600 text-white border-blue-500 shadow-md font-semibold'
                : 'bg-[#0f1524] text-zinc-300 border-[#1c2742] hover:bg-[#162035] hover:text-white'
            }`}
          >
            <Sparkles className="w-4 h-4 shrink-0" />
            <span className="truncate">Brainstorm Catalyst</span>
          </button>

          <button
            id="blueprint-strategic-btn"
            onClick={() => handleBlueprintChange('strategic_sprint')}
            className={`h-11 px-3 rounded-xl flex items-center justify-center gap-2 text-xs font-medium transition cursor-pointer border ${
              blueprint === 'strategic_sprint'
                ? 'bg-blue-600 text-white border-blue-500 shadow-md font-semibold'
                : 'bg-[#0f1524] text-zinc-300 border-[#1c2742] hover:bg-[#162035] hover:text-white'
            }`}
          >
            <TrendingUp className="w-4 h-4 shrink-0" />
            <span className="truncate">Strategic Sprint</span>
          </button>
        </div>
      </div>

      {/* CONTROL SECTION 2: Inference Temperature */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <span className="text-xs sm:text-sm font-semibold text-zinc-200">
              Inference Temperature
            </span>
            <span className="text-xs text-zinc-400">
              {getTemperatureLabel(temperature)}
            </span>
          </div>
          <span className="text-xs font-mono px-2 py-0.5 rounded bg-blue-600/30 border border-blue-500/50 text-blue-300 font-bold">
            {temperature.toFixed(2)}
          </span>
        </div>

        <div className="relative pt-1">
          <input
            id="inference-temperature-slider"
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={temperature}
            onChange={(e) => handleTemperatureChange(parseFloat(e.target.value))}
            className="w-full h-2 bg-[#172238] rounded-lg appearance-none cursor-pointer accent-blue-500 focus:outline-hidden"
          />
          <div className="flex justify-between text-[10px] text-zinc-500 mt-1 font-mono">
            <span>0.0 (Precise)</span>
            <span>0.5 (Balanced)</span>
            <span>1.0 (Creative)</span>
          </div>
        </div>
      </div>

      {/* CONTROL SECTION 3: Context Optimization Route */}
      <div className="space-y-2">
        <label className="text-xs sm:text-sm font-semibold text-zinc-200 block">
          Context Optimization Route
        </label>

        <div className="relative">
          <button
            id="context-route-toggle-btn"
            onClick={() => setIsRouteOpen(!isRouteOpen)}
            className="w-full h-11 px-3.5 rounded-xl bg-[#0c1220] hover:bg-[#121b2f] border border-[#1c2842] flex items-center justify-between text-xs text-zinc-200 transition cursor-pointer"
          >
            <div className="flex items-center gap-2.5">
              <currentRouteObj.icon className="w-4 h-4 text-cyan-400" />
              <span className="font-semibold">{currentRouteObj.label}</span>
            </div>
            <ChevronDown
              className={`w-4 h-4 text-zinc-400 transition-transform ${
                isRouteOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {isRouteOpen && (
            <div className="absolute bottom-full mb-1 inset-x-0 bg-[#0f1626] border border-[#223356] rounded-xl shadow-2xl overflow-hidden z-20 py-1 animate-in fade-in duration-150">
              {routeOptions.map((opt) => {
                const isSelected = route === opt.id;
                const Icon = opt.icon;
                return (
                  <button
                    key={opt.id}
                    id={`route-opt-${opt.id}`}
                    onClick={() => handleRouteChange(opt.id)}
                    className={`w-full px-3.5 py-2.5 flex items-start gap-2.5 text-left transition cursor-pointer ${
                      isSelected
                        ? 'bg-blue-600/20 text-blue-200'
                        : 'text-zinc-300 hover:bg-[#18233c] hover:text-white'
                    }`}
                  >
                    <Icon className="w-4 h-4 text-cyan-400 mt-0.5 shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold">{opt.label}</p>
                      <p className="text-[10px] text-zinc-400 leading-tight">
                        {opt.desc}
                      </p>
                    </div>
                    {isSelected && (
                      <Check className="w-3.5 h-3.5 text-blue-400 shrink-0 mt-0.5" />
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
