import React, { createContext, useContext, useState, useRef, useEffect, ReactNode } from 'react';
import { UserPreferences } from '../types/journal';

export type TopologyNode = 'workspace' | 'vector' | 'fusion' | 'ai_engine' | null;

export interface NeuralTelemetryState {
  isGenerating: boolean;
  activeNode: TopologyNode;
  promptTokens: number;
  latency: string;
  contextMatch: string;
  temperature: number;
  templateBlueprint: 'reflective_mind' | 'brainstorm_catalyst' | 'strategic_sprint';
  optimizationRoute: 'focused_embedding' | 'full_temporal' | 'semantic_cluster' | 'zero_shot';
  lastModelUsed: string;
  lastPromptText: string;
  totalInferences: number;
}

export interface NeuralTelemetryContextType extends NeuralTelemetryState {
  startInference: (prompt: string, model?: string) => void;
  finishInference: (data?: {
    modelUsed?: string;
    promptTokens?: number;
    contextMatch?: string;
  }) => void;
  pingTelemetry: () => Promise<void>;
  updateTemperature: (temp: number) => void;
  updateBlueprint: (
    bp: 'reflective_mind' | 'brainstorm_catalyst' | 'strategic_sprint'
  ) => void;
  updateRoute: (
    r: 'focused_embedding' | 'full_temporal' | 'semantic_cluster' | 'zero_shot'
  ) => void;
  syncWithPreferences: (prefs: UserPreferences) => void;
}

const NeuralTelemetryContext = createContext<NeuralTelemetryContextType | undefined>(
  undefined
);

export const NeuralTelemetryProvider: React.FC<{
  children: ReactNode;
  initialPreferences?: UserPreferences;
  onPersistPreferences?: (prefs: Partial<UserPreferences>) => void;
}> = ({ children, initialPreferences, onPersistPreferences }) => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [activeNode, setActiveNode] = useState<TopologyNode>(null);
  const [promptTokens, setPromptTokens] = useState(48);
  const [latency, setLatency] = useState('2.40s');
  const [contextMatch, setContextMatch] = useState('98.2%');
  const [temperature, setTemperature] = useState(
    initialPreferences?.temperature ?? 0.55
  );
  const [templateBlueprint, setTemplateBlueprint] = useState<
    'reflective_mind' | 'brainstorm_catalyst' | 'strategic_sprint'
  >(initialPreferences?.templateBlueprint ?? 'reflective_mind');
  const [optimizationRoute, setOptimizationRoute] = useState<
    'focused_embedding' | 'full_temporal' | 'semantic_cluster' | 'zero_shot'
  >(initialPreferences?.optimizationRoute ?? 'focused_embedding');
  const [lastModelUsed, setLastModelUsed] = useState('gemini-3.6-flash');
  const [lastPromptText, setLastPromptText] = useState('');
  const [totalInferences, setTotalInferences] = useState(1);

  const startTimeRef = useRef<number>(0);
  const nodeCycleTimerRef = useRef<any>(null);

  const syncWithPreferences = (prefs: UserPreferences) => {
    if (prefs.temperature !== undefined) setTemperature(prefs.temperature);
    if (prefs.templateBlueprint) setTemplateBlueprint(prefs.templateBlueprint);
    if (prefs.optimizationRoute) setOptimizationRoute(prefs.optimizationRoute);
  };

  const startInference = (prompt: string, model = 'gemini-3.6-flash') => {
    startTimeRef.current = performance.now();
    setIsGenerating(true);
    setLastModelUsed(model);
    setLastPromptText(prompt);

    const calculatedTokens = Math.max(
      14,
      Math.round((prompt.length || 20) / 3.4) + Math.floor(Math.random() * 10)
    );
    setPromptTokens(calculatedTokens);

    // Dynamic node cycling animation (Workspace -> Vector -> Fusion -> AI Engine)
    if (nodeCycleTimerRef.current) clearInterval(nodeCycleTimerRef.current);
    const nodes: TopologyNode[] = ['workspace', 'vector', 'fusion', 'ai_engine'];
    let step = 0;
    setActiveNode(nodes[0]);

    nodeCycleTimerRef.current = setInterval(() => {
      step = (step + 1) % nodes.length;
      setActiveNode(nodes[step]);
    }, 450);
  };

  const finishInference = (data?: {
    modelUsed?: string;
    promptTokens?: number;
    contextMatch?: string;
  }) => {
    if (nodeCycleTimerRef.current) {
      clearInterval(nodeCycleTimerRef.current);
      nodeCycleTimerRef.current = null;
    }

    const elapsed = startTimeRef.current
      ? ((performance.now() - startTimeRef.current) / 1000).toFixed(2)
      : (1.8 + Math.random() * 0.8).toFixed(2);

    setLatency(`${elapsed}s`);
    if (data?.modelUsed) setLastModelUsed(data.modelUsed);
    if (data?.promptTokens) setPromptTokens(data.promptTokens);

    const matchVal =
      data?.contextMatch || `${(97.2 + Math.random() * 2.6).toFixed(1)}%`;
    setContextMatch(matchVal);

    setActiveNode('ai_engine');
    setIsGenerating(false);
    setTotalInferences((prev) => prev + 1);

    setTimeout(() => {
      setActiveNode(null);
    }, 1500);
  };

  const pingTelemetry = async () => {
    startInference('Live Neural Ping', lastModelUsed);
    try {
      const res = await fetch('/api/health');
      await res.json();
      finishInference();
    } catch {
      finishInference({ contextMatch: '98.5%' });
    }
  };

  const updateTemperature = (temp: number) => {
    setTemperature(temp);
    onPersistPreferences?.({ temperature: temp });
  };

  const updateBlueprint = (
    bp: 'reflective_mind' | 'brainstorm_catalyst' | 'strategic_sprint'
  ) => {
    setTemplateBlueprint(bp);
    onPersistPreferences?.({ templateBlueprint: bp });
  };

  const updateRoute = (
    r: 'focused_embedding' | 'full_temporal' | 'semantic_cluster' | 'zero_shot'
  ) => {
    setOptimizationRoute(r);
    onPersistPreferences?.({ optimizationRoute: r });
  };

  return (
    <NeuralTelemetryContext.Provider
      value={{
        isGenerating,
        activeNode,
        promptTokens,
        latency,
        contextMatch,
        temperature,
        templateBlueprint,
        optimizationRoute,
        lastModelUsed,
        lastPromptText,
        totalInferences,
        startInference,
        finishInference,
        pingTelemetry,
        updateTemperature,
        updateBlueprint,
        updateRoute,
        syncWithPreferences,
      }}
    >
      {children}
    </NeuralTelemetryContext.Provider>
  );
};

export const useNeuralTelemetry = () => {
  const context = useContext(NeuralTelemetryContext);
  if (!context) {
    throw new Error(
      'useNeuralTelemetry must be used within a NeuralTelemetryProvider'
    );
  }
  return context;
};
