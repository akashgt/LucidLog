import React from 'react';
import { X, Activity } from 'lucide-react';
import { NeuralFlowVisualizer } from './NeuralFlowVisualizer';
import { UserPreferences } from '../types/journal';

interface NeuralFlowModalProps {
  isOpen: boolean;
  onClose: () => void;
  preferences?: UserPreferences;
  onUpdatePreferences?: (pref: Partial<UserPreferences>) => Promise<void> | void;
}

export const NeuralFlowModal: React.FC<NeuralFlowModalProps> = ({
  isOpen,
  onClose,
  preferences,
  onUpdatePreferences,
}) => {
  if (!isOpen) return null;

  return (
    <div
      id="neural-flow-modal-backdrop"
      className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-5"
      onClick={onClose}
    >
      <div
        id="neural-flow-modal-card"
        className="bg-[#080c14] border border-[#1b2742] rounded-2xl w-full max-w-2xl max-h-[92vh] overflow-y-auto shadow-2xl animate-in fade-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-[#18233b] flex items-center justify-between sticky top-0 bg-[#080c14]/95 backdrop-blur-md z-30">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-950 border border-indigo-700/50 text-cyan-400 flex items-center justify-center">
              <Activity className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-bold text-white">
                Cognitive Topology & Neural Telemetry
              </h2>
              <p className="text-[11px] text-zinc-400">
                Real-time vector embeddings routing, temperature tuning, and flux telemetry
              </p>
            </div>
          </div>
          <button
            id="close-neural-modal-btn"
            onClick={onClose}
            className="p-1.5 text-zinc-400 hover:text-white rounded-lg hover:bg-[#151f36] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body Visualizer */}
        <div className="p-4 sm:p-6">
          <NeuralFlowVisualizer
            preferences={preferences}
            onUpdatePreferences={onUpdatePreferences}
          />
        </div>
      </div>
    </div>
  );
};
