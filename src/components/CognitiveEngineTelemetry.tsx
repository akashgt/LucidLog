import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Brain,
  Sparkles,
  Zap,
  TrendingUp,
  Sliders,
  ChevronDown,
  Layers,
  Activity,
  Share2,
  Crosshair,
  List,
  Info,
  Radio,
  Cpu,
  Database,
  Search,
  CheckCircle2,
} from 'lucide-react';

export type BlueprintType = 'Reflective Mind' | 'Brainstorm Catalyst' | 'Strategic Sprint';
export type OptimizationRouteType =
  | 'Focused Embedding Lookup'
  | 'Hierarchical Semantic Search'
  | 'Zero-Shot Dynamic Context Window'
  | 'Hybrid Vector & Recency Rerank';

export interface TelemetryMetrics {
  promptTokens: number;
  contextMatch: number;
  latencySeconds: number;
}

export interface CognitiveEngineTelemetryProps {
  blueprint: BlueprintType;
  onBlueprintChange: (blueprint: BlueprintType) => void;
  temperature: number;
  onTemperatureChange: (temp: number) => void;
  optimizationRoute: OptimizationRouteType;
  onOptimizationRouteChange: (route: OptimizationRouteType) => void;
  metrics: TelemetryMetrics;
  onSelectPromptTemplate?: (promptText: string) => void;
  isEngineActive?: boolean;
  isProcessing?: boolean;
  exchangeCount?: number;
}

type ActiveNodeKey = 'workspace' | 'embeddings' | 'fusion' | 'engine' | null;

interface NodeDetail {
  title: string;
  subtitle: string;
  badge: string;
  badgeColor: string;
  stats: { label: string; value: string }[];
  description: string;
}

const NODE_DETAILS: Record<'workspace' | 'embeddings' | 'fusion' | 'engine', NodeDetail> = {
  workspace: {
    title: 'Journal Workspace',
    subtitle: 'Client-Side Input & Local Tokenizer',
    badge: 'Active Ingestion',
    badgeColor: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
    stats: [
      { label: 'Token Window', value: '4,096 tokens' },
      { label: 'Buffer State', value: 'Synced' },
      { label: 'Sanitization', value: 'Strict XSS Guard' },
    ],
    description: 'Captures and sanitizes raw introspective reflections, segmenting user inputs for multi-tier semantic processing.',
  },
  embeddings: {
    title: 'Vector Embeddings Store',
    subtitle: '768-Dimensional Dense Semantic Index',
    badge: 'Cosine Sim: 0.95',
    badgeColor: 'bg-indigo-500/20 text-indigo-400 border-indigo-500/30',
    stats: [
      { label: 'Embedder', value: 'text-embedding-004' },
      { label: 'Index Chunks', value: '24 Indexed Nodes' },
      { label: 'Quantization', value: 'FP16 Dense' },
    ],
    description: 'Transforms textual thoughts into dense geometric vector points, enabling sub-millisecond retrieval of thematic patterns.',
  },
  fusion: {
    title: 'Context Fusion Node',
    subtitle: 'Dynamic Cross-Attention Re-ranker',
    badge: 'Fusion Active',
    badgeColor: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
    stats: [
      { label: 'Rerank Top-K', value: 'Top 5 Chunks' },
      { label: 'Context Weight', value: '0.88 Optimal' },
      { label: 'Entropy Score', value: '0.14 Low Noise' },
    ],
    description: 'Harmonizes historical cognitive context with current prompts using attention weights to eliminate hallucination.',
  },
  engine: {
    title: 'AI Generation Engine',
    subtitle: 'Gemini Resilient Multi-Tier Cluster',
    badge: 'Ladder Armed',
    badgeColor: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
    stats: [
      { label: 'Primary Node', value: 'gemini-3.6-flash' },
      { label: 'Fallback Ready', value: 'gemini-3.1-flash-lite' },
      { label: 'Safety Filters', value: 'Block None (Private)' },
    ],
    description: 'Executes high-speed contextual reasoning with automatic fallback failover to ensure uninterrupted thought partnership.',
  },
};

const BLUEPRINT_CONFIGS: Record<
  BlueprintType,
  {
    icon: React.ReactNode;
    tags: string[];
    samplePrompt: string;
    description: string;
    badgeColor: string;
  }
> = {
  'Reflective Mind': {
    icon: <Brain className="w-3.5 h-3.5" />,
    tags: ['#Cognitive Flow', '#Emotional Registry', '#Presence'],
    samplePrompt: '“Today I noticed a transition in my focus when...”',
    description: 'Deep introspective inquiry balancing emotional undercurrents with self-awareness.',
    badgeColor: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  },
  'Brainstorm Catalyst': {
    icon: <Sparkles className="w-3.5 h-3.5" />,
    tags: ['#Lateral Thinking', '#Unconventional Ideas', '#Divergence'],
    samplePrompt: '“If I inverted my core assumption about this bottleneck, what emerges?”',
    description: 'High-temperature lateral thinking for unlocking divergent creative pathways.',
    badgeColor: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
  },
  'Strategic Sprint': {
    icon: <TrendingUp className="w-3.5 h-3.5" />,
    tags: ['#Execution Clarity', '#Risk Mitigation', '#High Leverage'],
    samplePrompt: '“What single high-leverage move unblocks my primary objective this week?”',
    description: 'Structured analytical reasoning prioritizing leverage, focus, and velocity.',
    badgeColor: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
  },
};

const OPTIMIZATION_ROUTES: OptimizationRouteType[] = [
  'Focused Embedding Lookup',
  'Hierarchical Semantic Search',
  'Zero-Shot Dynamic Context Window',
  'Hybrid Vector & Recency Rerank',
];

export const CognitiveEngineTelemetry: React.FC<CognitiveEngineTelemetryProps> = ({
  blueprint,
  onBlueprintChange,
  temperature,
  onTemperatureChange,
  optimizationRoute,
  onOptimizationRouteChange,
  metrics,
  onSelectPromptTemplate,
  isEngineActive = true,
  isProcessing = false,
  exchangeCount = 0,
}) => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [activeNode, setActiveNode] = useState<ActiveNodeKey>(null);
  const [pulseCount, setPulseCount] = useState(0);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);

  // Trigger synaptic pulse automatically when processing state turns true
  useEffect(() => {
    if (isProcessing) {
      setPulseCount((prev) => prev + 1);
    }
  }, [isProcessing]);

  const currentConfig = BLUEPRINT_CONFIGS[blueprint];

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    setMousePos({
      x: ((e.clientX - rect.left) / rect.width - 0.5) * 20,
      y: ((e.clientY - rect.top) / rect.height - 0.5) * 20,
    });
  };

  const triggerSynapticBurst = () => {
    setPulseCount((prev) => prev + 1);
  };

  // Speed and visual intensity adjustments:
  // At first (0 exchanges & idle): very slow & peaceful (5.8s / 5.2s duration)
  // As we chat (exchanges grow): builds momentum (down to 3.0s / 2.6s)
  // When model is thinking (isProcessing): hyper-speed (0.75s / 0.65s)
  const baseDur = Math.max(3.0, 5.8 - exchangeCount * 0.35);
  const topDur = isProcessing ? '0.75s' : `${baseDur.toFixed(2)}s`;
  const topBegin = isProcessing ? '0.35s' : `${(baseDur / 2).toFixed(2)}s`;
  const botDur = isProcessing ? '0.65s' : `${(baseDur * 0.88).toFixed(2)}s`;
  const botBegin = isProcessing ? '0.3s' : `${(baseDur * 0.44).toFixed(2)}s`;

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      className={`w-full bg-[#161922] border rounded-3xl p-5 sm:p-6 text-slate-200 shadow-2xl relative overflow-hidden transition-all duration-500 ${
        isProcessing
          ? 'border-blue-500/80 shadow-blue-500/20 ring-1 ring-blue-500/40'
          : 'border-[#232736]'
      }`}
    >
      {/* Dynamic Background Ambient Light reacting to Blueprint, Mouse, and Processing state */}
      <div
        className={`absolute w-72 h-72 rounded-full blur-3xl pointer-events-none transition-all duration-700 ${
          isProcessing ? 'opacity-50 scale-125' : 'opacity-20'
        }`}
        style={{
          background: isProcessing
            ? 'radial-gradient(circle, #3b82f6 0%, #8b5cf6 50%, transparent 75%)'
            : blueprint === 'Brainstorm Catalyst'
            ? 'radial-gradient(circle, #f59e0b 0%, transparent 70%)'
            : blueprint === 'Strategic Sprint'
            ? 'radial-gradient(circle, #10b981 0%, transparent 70%)'
            : 'radial-gradient(circle, #3b82f6 0%, transparent 70%)',
          top: `calc(10% + ${mousePos.y * 1.5}px)`,
          left: `calc(30% + ${mousePos.x * 1.5}px)`,
        }}
      />

      {/* Top Neural Graph & Topology Architecture Container */}
      <div className={`relative w-full h-56 sm:h-60 bg-[#0f121a]/95 rounded-2xl border p-4 flex flex-col justify-between overflow-hidden group transition-all duration-500 ${
        isProcessing ? 'border-blue-500/50 shadow-inner' : 'border-[#1f2330]'
      }`}>
        {/* Ambient Grid Pattern */}
        <div
          className="absolute inset-0 opacity-[0.07] pointer-events-none"
          style={{
            backgroundImage: `radial-gradient(circle, #60a5fa 1px, transparent 1px)`,
            backgroundSize: '16px 16px',
          }}
        />

        {/* Dynamic Processing Status Banner */}
        {isProcessing && (
          <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-blue-500 via-indigo-400 to-purple-500 animate-pulse z-30" />
        )}

        {/* Live Topology Status Indicator & Synaptic Ping Button */}
        <div className="absolute top-3 left-3 z-20 flex items-center gap-2">
          <button
            onClick={triggerSynapticBurst}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[10px] font-mono transition-all cursor-pointer shadow-sm active:scale-95 ${
              isProcessing
                ? 'bg-blue-500/30 border-blue-400 text-blue-200 shadow-blue-500/30 animate-pulse'
                : 'bg-blue-500/10 hover:bg-blue-500/25 border-blue-500/30 text-blue-400 hover:text-blue-300'
            }`}
            title="Click to pulse synaptic photons across neural pathways"
          >
            <span className={`w-1.5 h-1.5 rounded-full ${isProcessing ? 'bg-blue-300 animate-ping' : 'bg-blue-400 animate-ping'}`} />
            <Activity className={`w-3 h-3 ${isProcessing ? 'animate-spin' : ''}`} />
            <span>{isProcessing ? 'Neural Synapse Active...' : 'Ping Neural Flow'}</span>
          </button>
        </div>

        {/* Top Right Live Waveform Visualizer */}
        <div className="absolute top-3 right-3 z-20 flex items-center gap-1 bg-[#151926]/80 px-2 py-1 rounded-lg border border-[#232a3d]">
          <span className={`text-[9px] font-mono mr-1 ${isProcessing ? 'text-blue-300 font-bold' : 'text-slate-400'}`}>
            {isProcessing ? 'TRANSMITTING' : 'FLUX'}
          </span>
          {[40, 75, 55, 90, 60, 85, 45].map((height, i) => (
            <motion.span
              key={i}
              className={`w-0.5 rounded-full ${isProcessing ? 'bg-blue-300 shadow-sm shadow-blue-400' : 'bg-blue-400'}`}
              animate={{
                height: isProcessing
                  ? [height * 0.15, height * 0.35, height * 0.15]
                  : [height * 0.12, height * 0.22, height * 0.12],
                opacity: isProcessing ? [0.8, 1, 0.8] : [0.5, 1, 0.5],
              }}
              transition={{
                duration: isProcessing ? 0.35 + (i % 3) * 0.1 : 1 + (i % 3) * 0.3,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            />
          ))}
        </div>

        {/* SVG Flow Connectors with Rich Laser Photons and Animated Motion */}
        <svg
          className="absolute inset-0 w-full h-full pointer-events-none z-0"
          preserveAspectRatio="none"
          viewBox="0 0 400 180"
        >
          <defs>
            <linearGradient id="laserBlue" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#3b82f6" stopOpacity={isProcessing ? "0.7" : "0.3"} />
              <stop offset="50%" stopColor="#60a5fa" stopOpacity={isProcessing ? "1" : "0.9"} />
              <stop offset="100%" stopColor="#a855f7" stopOpacity={isProcessing ? "1" : "0.8"} />
            </linearGradient>
            <linearGradient id="laserGreen" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#3b82f6" stopOpacity={isProcessing ? "0.7" : "0.3"} />
              <stop offset="50%" stopColor="#10b981" stopOpacity={isProcessing ? "1" : "0.9"} />
              <stop offset="100%" stopColor="#60a5fa" stopOpacity={isProcessing ? "1" : "0.8"} />
            </linearGradient>
            <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation={isProcessing ? "3.5" : "2"} result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>

          {/* Top bezier path: Journal Workspace (68,90) -> Vector Store (200,32) -> AI Engine (332,90) */}
          <path
            id="topFlowPath"
            d="M 68 90 Q 200 15 332 90"
            fill="none"
            stroke="url(#laserBlue)"
            strokeWidth={isProcessing ? "3" : "2"}
            strokeDasharray={isProcessing ? "6,4" : "4,6"}
          />

          {/* Bottom bezier path: Journal Workspace (68,90) -> Context Fusion (200,148) -> AI Engine (332,90) */}
          <path
            id="bottomFlowPath"
            d="M 68 90 Q 200 165 332 90"
            fill="none"
            stroke="url(#laserGreen)"
            strokeWidth={isProcessing ? "3" : "2"}
            strokeDasharray={isProcessing ? "6,4" : "4,6"}
          />

          {/* Traveling Photons along Top Path */}
          <circle r={isProcessing ? "5" : "3.5"} fill={isProcessing ? "#93c5fd" : "#60a5fa"} filter="url(#glow)">
            <animateMotion
              key={`top1_${pulseCount}_${isProcessing}`}
              path="M 68 90 Q 200 15 332 90"
              dur={topDur}
              repeatCount="indefinite"
            />
          </circle>
          <circle r={isProcessing ? "4.5" : "2.5"} fill={isProcessing ? "#e879f9" : "#c084fc"} filter="url(#glow)">
            <animateMotion
              key={`top2_${pulseCount}_${isProcessing}`}
              path="M 68 90 Q 200 15 332 90"
              dur={topDur}
              begin={topBegin}
              repeatCount="indefinite"
            />
          </circle>

          {/* Additional rapid particles when isProcessing is active */}
          {isProcessing && (
            <circle r="4" fill="#67e8f9" filter="url(#glow)">
              <animateMotion
                key={`top3_${pulseCount}`}
                path="M 68 90 Q 200 15 332 90"
                dur={topDur}
                begin="0.15s"
                repeatCount="indefinite"
              />
            </circle>
          )}

          {/* Traveling Photons along Bottom Path */}
          <circle r={isProcessing ? "5" : "3.5"} fill={isProcessing ? "#6ee7b7" : "#34d399"} filter="url(#glow)">
            <animateMotion
              key={`bot1_${pulseCount}_${isProcessing}`}
              path="M 68 90 Q 200 165 332 90"
              dur={botDur}
              repeatCount="indefinite"
            />
          </circle>
          <circle r={isProcessing ? "4.5" : "2.5"} fill={isProcessing ? "#7dd3fc" : "#38bdf8"} filter="url(#glow)">
            <animateMotion
              key={`bot2_${pulseCount}_${isProcessing}`}
              path="M 68 90 Q 200 165 332 90"
              dur={botDur}
              begin={botBegin}
              repeatCount="indefinite"
            />
          </circle>

          {/* Additional rapid bottom particle when isProcessing */}
          {isProcessing && (
            <circle r="4" fill="#a7f3d0" filter="url(#glow)">
              <animateMotion
                key={`bot3_${pulseCount}`}
                path="M 68 90 Q 200 165 332 90"
                dur={botDur}
                begin="0.15s"
                repeatCount="indefinite"
              />
            </circle>
          )}
        </svg>

        {/* Top Center Node: Vector Embeddings Store */}
        <div className="relative z-10 flex flex-col items-center">
          <span className="text-[10px] sm:text-[11px] font-semibold text-slate-400 mb-1 tracking-tight flex items-center gap-1">
            <span>Vector Embeddings Store</span>
          </span>
          <motion.button
            whileHover={{ scale: 1.15, y: -2 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setActiveNode(activeNode === 'embeddings' ? null : 'embeddings')}
            className={`w-11 h-11 rounded-full border flex items-center justify-center transition-all cursor-pointer relative shadow-lg ${
              isProcessing
                ? 'bg-indigo-600/60 border-indigo-400 shadow-indigo-500/50 scale-105'
                : activeNode === 'embeddings'
                ? 'bg-indigo-600/40 border-indigo-400 shadow-indigo-500/30'
                : 'bg-[#1b2030] hover:bg-[#242b42] border-[#2b334a] hover:border-indigo-500/60 shadow-blue-500/5'
            }`}
          >
            {/* Ambient Pulse Ring */}
            <span className={`absolute inset-0 rounded-full border border-indigo-400/60 ${isProcessing ? 'animate-ping opacity-70' : 'animate-ping opacity-30'} pointer-events-none`} />
            <Share2 className={`w-4 h-4 ${isProcessing ? 'text-indigo-200' : 'text-indigo-400'}`} />
          </motion.button>
        </div>

        {/* Center Row: Left (Journal Workspace) & Right (AI Generation Engine) */}
        <div className="relative z-10 flex items-center justify-between px-2 sm:px-6">
          {/* Left Node: Journal Workspace */}
          <div className="flex flex-col items-center">
            <span className="text-[10px] sm:text-[11px] font-semibold text-slate-400 mb-1 tracking-tight">
              Journal Workspace
            </span>
            <motion.button
              whileHover={{ scale: 1.15, x: -2 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setActiveNode(activeNode === 'workspace' ? null : 'workspace')}
              className={`w-13 h-13 rounded-full border flex items-center justify-center transition-all cursor-pointer relative shadow-lg ${
                isProcessing
                  ? 'bg-blue-600/50 border-blue-400 shadow-blue-500/50'
                  : activeNode === 'workspace'
                  ? 'bg-blue-600/40 border-blue-400 shadow-blue-500/30'
                  : 'bg-[#1b2030] hover:bg-[#242b42] border-[#2b334a] hover:border-blue-500/60'
              }`}
            >
              <span className={`absolute inset-0 rounded-full border border-blue-400/50 ${isProcessing ? 'animate-ping opacity-60' : 'animate-pulse opacity-30'} pointer-events-none`} />
              <List className="w-5 h-5 text-blue-400" />
            </motion.button>
          </div>

          {/* Right Node: AI Generation Engine (With Multi-Layer Orbital Radar & Ripple Rings) */}
          <div className="flex flex-col items-center">
            <span className="text-[10px] sm:text-[11px] font-semibold text-slate-400 mb-1 tracking-tight flex items-center gap-1">
              <span>AI Generation Engine</span>
            </span>
            <div className="relative flex items-center justify-center">
              {/* Outer Counter-Rotating Dashed Orbit Ring */}
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: isProcessing ? 3.5 : 12, repeat: Infinity, ease: 'linear' }}
                className={`absolute -inset-4 rounded-full border border-dashed pointer-events-none transition-colors ${
                  isProcessing ? 'border-purple-400/80 shadow-md shadow-purple-500/30' : 'border-purple-500/40'
                }`}
              />

              {/* Inner Clockwise Orbit Ring */}
              <motion.div
                animate={{ rotate: -360 }}
                transition={{ duration: isProcessing ? 2 : 7, repeat: Infinity, ease: 'linear' }}
                className={`absolute -inset-2.5 rounded-full border border-dashed pointer-events-none transition-colors ${
                  isProcessing ? 'border-blue-300' : 'border-blue-400/60'
                }`}
              >
                {/* Orbiting Satellite Dot */}
                <span className={`absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full ${
                  isProcessing
                    ? 'w-3 h-3 bg-cyan-300 shadow-lg shadow-cyan-400 animate-pulse'
                    : 'w-2 h-2 bg-blue-400 shadow-md shadow-blue-400'
                }`} />
              </motion.div>

              {/* Glowing Aura Blur */}
              <div className={`absolute -inset-2 rounded-full pointer-events-none transition-all duration-300 ${
                isProcessing ? 'bg-purple-500/50 blur-lg scale-110' : 'bg-blue-500/25 blur-md'
              }`} />

              {/* Central Engine Interactive Core Button */}
              <motion.button
                whileHover={{ scale: 1.15, rotate: [0, -5, 5, 0] }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setActiveNode(activeNode === 'engine' ? null : 'engine')}
                className={`w-14 h-14 rounded-full border-2 flex items-center justify-center shadow-xl relative z-10 cursor-pointer transition-all ${
                  isProcessing
                    ? 'bg-[#281b4d] border-purple-300 shadow-purple-500/60 ring-2 ring-purple-400/50 scale-105'
                    : activeNode === 'engine'
                    ? 'bg-[#1e1a38] border-purple-400 shadow-purple-500/40'
                    : 'bg-[#131a2c] hover:bg-[#1a233b] border-blue-500/70 hover:border-blue-400 shadow-blue-500/30'
                }`}
              >
                <motion.span
                  animate={{
                    scale: isProcessing ? [1, 1.25, 1] : [1, 1.1, 1],
                    rotate: isProcessing ? [-3, 3, -3] : [0, 0, 0],
                  }}
                  transition={{
                    duration: isProcessing ? 0.6 : 2.2,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                  className="text-xl select-none"
                >
                  🧠
                </motion.span>
              </motion.button>
            </div>
          </div>
        </div>

        {/* Bottom Center Node: Context Fusion Node */}
        <div className="relative z-10 flex flex-col items-center">
          <motion.button
            whileHover={{ scale: 1.15, y: 2 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setActiveNode(activeNode === 'fusion' ? null : 'fusion')}
            className={`w-11 h-11 rounded-full border flex items-center justify-center transition-all cursor-pointer relative shadow-lg ${
              isProcessing
                ? 'bg-emerald-600/60 border-emerald-400 shadow-emerald-500/50 scale-105'
                : activeNode === 'fusion'
                ? 'bg-emerald-600/40 border-emerald-400 shadow-emerald-500/30'
                : 'bg-[#1b2030] hover:bg-[#242b42] border-[#2b334a] hover:border-emerald-500/60'
            }`}
          >
            <span className={`absolute inset-0 rounded-full border border-emerald-400/60 ${isProcessing ? 'animate-ping opacity-70' : 'animate-ping opacity-30'} pointer-events-none`} />
            <Crosshair className={`w-4 h-4 ${isProcessing ? 'text-emerald-200' : 'text-emerald-400'}`} />
          </motion.button>
          <span className="text-[10px] sm:text-[11px] font-semibold text-slate-400 mt-1 tracking-tight">
            Context Fusion Node
          </span>
        </div>
      </div>

      {/* Interactive Node Telemetry Inspector Drawer (Opens on Node Click) */}
      <AnimatePresence>
        {activeNode && (
          <motion.div
            initial={{ opacity: 0, height: 0, y: -10 }}
            animate={{ opacity: 1, height: 'auto', y: 0 }}
            exit={{ opacity: 0, height: 0, y: -10 }}
            className="mt-4 p-4 rounded-2xl bg-[#0d1017] border border-[#262d3e] space-y-3 overflow-hidden shadow-xl"
          >
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="text-xs font-bold text-white tracking-wide">
                    {NODE_DETAILS[activeNode].title}
                  </h4>
                  <span
                    className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded-full border ${NODE_DETAILS[activeNode].badgeColor}`}
                  >
                    {NODE_DETAILS[activeNode].badge}
                  </span>
                </div>
                <p className="text-[10px] text-slate-400 mt-0.5">
                  {NODE_DETAILS[activeNode].subtitle}
                </p>
              </div>
              <button
                onClick={() => setActiveNode(null)}
                className="text-[10px] text-slate-400 hover:text-white px-2 py-1 rounded bg-[#1a1f2e] border border-[#2a3042] cursor-pointer"
              >
                Close
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2 py-2 border-y border-[#1c2233]">
              {NODE_DETAILS[activeNode].stats.map((stat, i) => (
                <div key={i} className="text-center">
                  <span className="text-[9px] text-slate-500 block">{stat.label}</span>
                  <span className="text-[11px] font-mono font-bold text-slate-200">
                    {stat.value}
                  </span>
                </div>
              ))}
            </div>

            <p className="text-[11px] text-slate-300 leading-relaxed font-sans">
              {NODE_DETAILS[activeNode].description}
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Telemetry Metrics Row (3 Interactive Counter Cards) */}
      <div className="grid grid-cols-3 gap-3 my-5 py-3 border-y border-[#232736]">
        <motion.div whileHover={{ y: -2 }} className="text-center transition-transform">
          <span className="text-[11px] text-slate-400 block mb-0.5 font-medium">Prompt Load</span>
          <span className="text-sm sm:text-base font-bold text-white font-mono tracking-tight">
            {metrics.promptTokens} tokens
          </span>
        </motion.div>
        <motion.div
          whileHover={{ y: -2 }}
          className="text-center border-x border-[#232736] transition-transform"
        >
          <span className="text-[11px] text-slate-400 block mb-0.5 font-medium">Context Match</span>
          <span className="text-sm sm:text-base font-bold text-white font-mono tracking-tight">
            {metrics.contextMatch.toFixed(1)}%
          </span>
        </motion.div>
        <motion.div whileHover={{ y: -2 }} className="text-center transition-transform">
          <span className="text-[11px] text-slate-400 block mb-0.5 font-medium">Inference Latency</span>
          <span className="text-sm sm:text-base font-bold text-white font-mono tracking-tight">
            {metrics.latencySeconds.toFixed(2)}s
          </span>
        </motion.div>
      </div>

      {/* Workspace Template Blueprint Selector with Animated Transitions */}
      <div className="space-y-2 mb-5">
        <div className="flex items-center justify-between">
          <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
            <span>Workspace Template Blueprint</span>
          </label>
          <span
            className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border transition-all ${currentConfig.badgeColor}`}
          >
            {blueprint}
          </span>
        </div>

        <div className="grid grid-cols-3 gap-1.5 bg-[#0f121a] p-1 rounded-2xl border border-[#232736]">
          {(['Reflective Mind', 'Brainstorm Catalyst', 'Strategic Sprint'] as BlueprintType[]).map((bp) => {
            const isSelected = blueprint === bp;
            return (
              <motion.button
                key={bp}
                whileTap={{ scale: 0.96 }}
                onClick={() => onBlueprintChange(bp)}
                className={`py-2 px-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer relative ${
                  isSelected
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-500/25 font-bold'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-[#181d2a]'
                }`}
              >
                {BLUEPRINT_CONFIGS[bp].icon}
                <span className="truncate">{bp}</span>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Inference Temperature Slider with Dynamic Reactive Description */}
      <div className="space-y-2 mb-5">
        <div className="flex items-center justify-between">
          <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
            <span>Inference Temperature</span>
            <span className="text-[10px] text-slate-400 font-normal">
              {temperature < 0.45 ? '(Focused / Deterministic)' : temperature > 0.7 ? '(Creative / Lateral)' : '(Balanced Intuition)'}
            </span>
          </label>
          <span className="text-xs font-mono font-bold text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded-md border border-blue-500/20">
            {temperature.toFixed(2)}
          </span>
        </div>

        <div className="relative flex items-center">
          <input
            type="range"
            min="0.1"
            max="1.0"
            step="0.05"
            value={temperature}
            onChange={(e) => onTemperatureChange(parseFloat(e.target.value))}
            className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Context Optimization Route Dropdown */}
      <div className="space-y-2 mb-5">
        <label className="text-xs font-semibold text-slate-300">
          Context Optimization Route
        </label>
        <div className="relative">
          <button
            type="button"
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            className="w-full flex items-center justify-between bg-[#0f121a] border border-[#232736] hover:border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white font-medium transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-2">
              <Cpu className="w-3.5 h-3.5 text-blue-400" />
              <span>{optimizationRoute}</span>
            </div>
            <ChevronDown
              className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${
                isDropdownOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          <AnimatePresence>
            {isDropdownOpen && (
              <motion.div
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                className="absolute left-0 right-0 top-full mt-1.5 bg-[#0f121a] border border-[#2a3042] rounded-xl shadow-2xl py-1.5 z-30 space-y-0.5"
              >
                {OPTIMIZATION_ROUTES.map((route) => (
                  <button
                    key={route}
                    type="button"
                    onClick={() => {
                      onOptimizationRouteChange(route);
                      setIsDropdownOpen(false);
                    }}
                    className={`w-full text-left px-3.5 py-2 text-xs transition-colors cursor-pointer flex items-center justify-between ${
                      optimizationRoute === route
                        ? 'bg-blue-600/20 text-blue-400 font-semibold'
                        : 'text-slate-300 hover:bg-[#1a1f2e]'
                    }`}
                  >
                    <span>{route}</span>
                    {optimizationRoute === route && (
                      <CheckCircle2 className="w-3.5 h-3.5 text-blue-400" />
                    )}
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Bottom Preset Prompt Card & Tag Chips with Interactive Hover Flare */}
      <motion.div
        whileHover={{ scale: 1.01, borderColor: '#3b82f6' }}
        whileTap={{ scale: 0.99 }}
        onClick={() => onSelectPromptTemplate?.(currentConfig.samplePrompt.replace(/[“”"]/g, ''))}
        className="bg-[#0f121a] border border-[#232736] rounded-2xl p-3.5 space-y-2 cursor-pointer transition-all group relative overflow-hidden"
        title="Click to load prompt template into journal reflection"
      >
        <div className="flex flex-wrap items-center gap-1.5">
          {currentConfig.tags.map((tag) => (
            <span
              key={tag}
              className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#1a1f2e] text-slate-400 border border-[#272d3f] group-hover:border-blue-500/40 group-hover:text-blue-300 transition-colors"
            >
              {tag}
            </span>
          ))}
        </div>
        <p className="text-xs text-slate-300 italic font-sans group-hover:text-white transition-colors">
          {currentConfig.samplePrompt}
        </p>
      </motion.div>
    </div>
  );
};
