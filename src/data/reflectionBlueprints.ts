import { MoodOption } from '../types/journal';

export interface ReflectionBlueprint {
  id: string;
  title: string;
  category: string;
  starterPrompt: string;
}

export const REFLECTION_BLUEPRINTS: ReflectionBlueprint[] = [
  {
    id: 'morning_intentions',
    title: 'Morning Intentions & Focus',
    category: 'Focus',
    starterPrompt: 'What is the single most essential outcome for today?',
  },
  {
    id: 'evening_decompress',
    title: 'Evening Decompress & Gratitude',
    category: 'Decompress',
    starterPrompt: 'What went well today, and what can I release before sleeping?',
  },
  {
    id: 'strategic_clarity',
    title: 'Strategic Clarity Sprint',
    category: 'Strategy',
    starterPrompt: 'Where is my energy creating the highest leverage right now?',
  },
  {
    id: 'brain_dump',
    title: 'Unfiltered Stream of Consciousness',
    category: 'Flow',
    starterPrompt: 'Raw, unedited thoughts on my mind right now:',
  },
];

export const MOOD_OPTIONS: MoodOption[] = [
  {
    id: 'thoughtful',
    label: 'Thoughtful',
    emoji: '🧐',
    color: 'text-amber-400 border-amber-500/30 bg-amber-500/10 hover:bg-amber-500/20',
    description: 'Contemplative analysis, pondering deeper meanings',
    defaultScore: 0.88,
  },
  {
    id: 'grateful',
    label: 'Grateful',
    emoji: '🙏',
    color: 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10 hover:bg-emerald-500/20',
    description: 'Grounding in appreciation and abundance',
    defaultScore: 0.95,
  },
  {
    id: 'inspired',
    label: 'Inspired',
    emoji: '✨',
    color: 'text-cyan-400 border-cyan-500/30 bg-cyan-500/10 hover:bg-cyan-500/20',
    description: 'Creative flow, vision, and high mental momentum',
    defaultScore: 0.92,
  },
  {
    id: 'calm',
    label: 'Calm',
    emoji: '🌿',
    color: 'text-teal-400 border-teal-500/30 bg-teal-500/10 hover:bg-teal-500/20',
    description: 'Grounded balance, peaceful mental clarity',
    defaultScore: 0.86,
  },
  {
    id: 'energized',
    label: 'Energized',
    emoji: '⚡',
    color: 'text-yellow-400 border-yellow-500/30 bg-yellow-500/10 hover:bg-yellow-500/20',
    description: 'High vitality, eager to build and execute',
    defaultScore: 0.94,
  },
  {
    id: 'anxious',
    label: 'Anxious',
    emoji: '🌧️',
    color: 'text-indigo-400 border-indigo-500/30 bg-indigo-500/10 hover:bg-indigo-500/20',
    description: 'Scattered thoughts, seeking unburdening',
    defaultScore: 0.60,
  },
  {
    id: 'tired',
    label: 'Tired',
    emoji: '🌙',
    color: 'text-purple-400 border-purple-500/30 bg-purple-500/10 hover:bg-purple-500/20',
    description: 'Cognitive fatigue, needing gentle closure',
    defaultScore: 0.50,
  },
];
