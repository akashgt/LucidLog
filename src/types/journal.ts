export type MessageRole = 'user' | 'model' | 'system';
export type InputSource = 'text' | 'voice_transcription' | 'system_prompt';
export type SessionStatus = 'active' | 'completed' | 'archived';

export type MoodType =
  | 'thoughtful'
  | 'grateful'
  | 'inspired'
  | 'calm'
  | 'energized'
  | 'anxious'
  | 'tired'
  | 'focused'
  | 'drained';

export interface MoodOption {
  id: MoodType;
  label: string;
  emoji: string;
  color: string;
  description: string;
  defaultScore: number;
}

export type GeminiModelId =
  | 'gemini-2.5-flash'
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
  content?: string;
  summary?: string;
  coreInsight?: string;
  actionItem?: string;
  blindSpots?: string[];
  mood?: MoodType;
  tags?: string[];
  wordCount?: number;
  charCount?: number;
  sentimentScore?: number; // 0.0 to 1.0
  status: SessionStatus;
  isFavorite?: boolean;
  isPinned?: boolean;
  isArchived?: boolean;
  messageCount: number;
  modelUsed?: GeminiModelId | string;
  blueprint?: string;
  messages?: JournalMessage[];
  createdAt: number;
  updatedAt: number;
}

export interface GoalMilestone {
  id: string;
  text: string;
  completed: boolean;
}

export interface GoalItem {
  id: string;
  userId: string;
  title: string;
  description: string;
  status: 'in_progress' | 'completed';
  milestones: GoalMilestone[];
  createdAt: number;
  updatedAt: number;
}

export type ConversationMode =
  | 'reflect'
  | 'summarize'
  | 'brainstorm'
  | 'challenge'
  | 'action_plan'
  | 'coach'
  | 'patterns';

export interface ConversationMessage {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: number;
  model?: string;
}

export type ReflectionBlueprintId =
  | 'morning_intentions'
  | 'evening_decompress'
  | 'strategic_clarity'
  | 'obstacle_inversion'
  | 'gratitude_grounding'
  | 'brain_dump';

export interface UserPreferences {
  aiModel?: GeminiModelId;
  theme?: 'light' | 'dark' | 'system';
  editorFontSize?: 'standard' | 'large' | 'spacious';
  autoTagging?: boolean;
  showDailyPrompt?: boolean;
  weeklyReviewNotifications?: boolean;
  temperature?: number;
  templateBlueprint?: 'reflective_mind' | 'brainstorm_catalyst' | 'strategic_sprint';
  optimizationRoute?: 'focused_embedding' | 'full_temporal' | 'semantic_cluster' | 'zero_shot';
}

export interface AIConversation {
  id: string;
  userId: string;
  title: string;
  mode: ConversationMode;
  messages: ConversationMessage[];
  contextRecentCount?: number;
  createdAt: number;
  updatedAt: number;
}

export interface WeeklyMonthlyReview {
  id: string;
  userId: string;
  type: 'weekly' | 'monthly';
  title: string;
  periodLabel: string;
  summaryText: string;
  reflectionVolume: number;
  topTheme: string;
  primaryMood: string;
  keyEpiphanies: string[];
  moodDistribution: { mood: string; count: number; percentage: number }[];
  recurringTags: { tag: string; count: number }[];
  createdAt: number;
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
  coreInsight?: string;
  blindSpots?: string[];
  actionItem?: string;
  tags: string[];
  sentimentScore: number;
  cognitiveThemes?: string[];
  mood?: MoodType;
  modelUsed?: string;
}

export interface UserAccountPreferences {
  defaultModel: GeminiModelId;
  defaultTemperature: number;
  theme: 'light' | 'dark' | 'system';
  displayName?: string;
  autoSynthesize: boolean;
  streamResponses: boolean;
  activeBlueprint: string;
  privacyRetentionDays: number;
}
