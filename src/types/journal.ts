export type MessageRole = 'user' | 'model' | 'system';
export type InputSource = 'text' | 'voice_transcription' | 'system_prompt';
export type SessionStatus = 'active' | 'completed' | 'archived';

export type GeminiModelId =
  | 'gemini-3.6-flash'
  | 'gemini-3.1-flash-lite'
  | 'gemini-flash-latest'
  | 'gemini-3.7-flash'
  | 'gemini-2.5-pro';

export interface GeminiModelOption {
  id: GeminiModelId;
  name: string;
  shortName: string;
  badge: string;
  badgeColor: string;
  description: string;
  latencyRating: 'Ultra-Fast' | 'Fast' | 'Standard' | 'Deep Reasoning';
  contextWindow: string;
  strengths: string[];
}

export interface JournalMessage {
  id: string;
  sessionId: string;
  userId: string;
  role: MessageRole;
  content: string;
  inputSource?: InputSource;
  modelUsed?: string;
  createdAt: number | string;
}

export interface JournalSession {
  id: string;
  userId: string;
  title: string;
  summary?: string;
  tags?: string[];
  sentimentScore?: number; // 0.0 to 1.0
  status: SessionStatus;
  messageCount: number;
  modelUsed?: GeminiModelId | string;
  blueprint?: string;
  createdAt: number | string;
  updatedAt: number | string;
}

export interface BlankPagePrompt {
  id: string;
  userId: string;
  promptText: string;
  category: 'Mindset' | 'Strategy' | 'Gratitude' | 'Reflection' | 'Focus';
  isUsed: boolean;
  createdAt: number | string;
}

export interface CognitiveSynthesisResult {
  summary: string;
  tags: string[];
  sentimentScore: number;
  cognitiveThemes?: string[];
  modelUsed?: string;
}

export interface UserAccountPreferences {
  defaultModel: GeminiModelId;
  defaultTemperature: number;
  autoSynthesize: boolean;
  streamResponses: boolean;
  activeBlueprint: string;
  privacyRetentionDays: number;
}
