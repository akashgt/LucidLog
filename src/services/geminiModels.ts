import { GeminiModelOption, GeminiModelId } from '../types/journal';

export const AVAILABLE_GEMINI_MODELS: GeminiModelOption[] = [
  {
    id: 'gemini-2.5-flash',
    name: 'Gemini 2.5 Flash',
    shortName: 'Flash 2.5',
    badge: 'High Reliability',
    badgeColor: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
    description: 'Rock-solid, highly available production model with generous free-tier throughput.',
    latencyRating: 'Fast',
    contextWindow: '1M tokens',
    strengths: ['High Reliability', 'Generous Quota', 'Fluid Dialogue'],
  },
  {
    id: 'gemini-3.6-flash',
    name: 'Gemini 3.6 Flash',
    shortName: 'Flash 3.6',
    badge: 'Primary Default',
    badgeColor: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
    description: 'High-speed cognitive reflection with optimal balance of introspective nuance and latency.',
    latencyRating: 'Fast',
    contextWindow: '1M tokens',
    strengths: ['Socratic Inquiry', 'Low Latency', 'Balanced Synthesis'],
  },
  {
    id: 'gemini-3.1-flash-lite',
    name: 'Gemini 3.1 Flash-Lite',
    shortName: 'Flash-Lite 3.1',
    badge: 'Ultra-Fast',
    badgeColor: 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30',
    description: 'Ultra-lightweight model designed for instant streaming, rapid note triage, and micro-journaling.',
    latencyRating: 'Ultra-Fast',
    contextWindow: '1M tokens',
    strengths: ['Sub-200ms TTFT', 'Quick Reflections', 'High Concurrency'],
  },
  {
    id: 'gemini-flash-latest',
    name: 'Gemini Flash Latest',
    shortName: 'Flash Latest',
    badge: 'Dynamic Alias',
    badgeColor: 'bg-indigo-500/20 text-indigo-400 border-indigo-500/30',
    description: 'Dynamic pointer that automatically tracks the freshest generation Flash production build.',
    latencyRating: 'Fast',
    contextWindow: '1M tokens',
    strengths: ['Latest Optimizations', 'Versatile Dialogue', 'Adaptive Tone'],
  },
  {
    id: 'gemini-3.7-flash',
    name: 'Gemini 3.7 Flash',
    shortName: 'Flash 3.7 Reasoning',
    badge: 'Deep Reasoning',
    badgeColor: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
    description: 'Advanced hybrid reasoning model for untangling complex personal and strategic dilemmas.',
    latencyRating: 'Deep Reasoning',
    contextWindow: '1M tokens',
    strengths: ['Extended Thinking', 'Blind-Spot Detection', 'Root-Cause Analysis'],
  },
  {
    id: 'gemini-2.5-pro',
    name: 'Gemini 2.5 Pro',
    shortName: 'Pro 2.5',
    badge: 'Max Synthesis',
    badgeColor: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
    description: 'Premier analytical engine for exhaustive long-form thematic distillation and deep strategic auditing.',
    latencyRating: 'Standard',
    contextWindow: '2M tokens',
    strengths: ['Complex Transcripts', 'Multi-Session Pattern Analysis', 'Maximum Fidelity'],
  },
];

export const DEFAULT_MODEL_ID: GeminiModelId = 'gemini-3.6-flash';

export function getModelInfo(modelId: string): GeminiModelOption {
  return (
    AVAILABLE_GEMINI_MODELS.find((m) => m.id === modelId) ||
    AVAILABLE_GEMINI_MODELS[0]
  );
}
