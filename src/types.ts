export type PrimaryTab = 'home' | 'history' | 'favorites' | 'settings';

export type ToolId =
  | 'smart-reply'
  | 'message-generator'
  | 'tone-changer'
  | 'email-writer'
  | 'social-messages'
  | 'grammar-fix'
  | 'translation'
  | 'professional';

export type AppView = PrimaryTab | ToolId | 'portfolio';

export interface ToolMeta {
  id: ToolId;
  title: string;
  shortTitle: string;
  description: string;
  category: 'Reply' | 'Write' | 'Polish' | 'Connect';
  placeholder: string;
}

export interface GeneratedOption {
  label: string;
  tone: string;
  text: string;
  note: string;
}

export interface SmartReplyResponse {
  detectedMessage: string;
  contextSummary: string;
  replies: GeneratedOption[];
}

export interface MultiVersionResponse {
  versions: GeneratedOption[];
}

export interface EmailResponse {
  subject: string;
  body: string;
  closing: string;
  alternativeSubject: string;
  shortBody: string;
}

export interface GrammarChange {
  original: string;
  fixed: string;
  reason: string;
}

export interface GrammarFixResponse {
  correctedText: string;
  summary: string;
  changes: GrammarChange[];
}

export interface TranslationResponse {
  detectedSource: string;
  translatedText: string;
  transliteration: string;
  alternativeTranslation: string;
  toneNote: string;
}

export interface HistoryItem {
  id: string;
  toolId: ToolId;
  toolTitle: string;
  promptSummary: string;
  tone: string;
  language: string;
  primaryText: string;
  subject?: string;
  allTexts: GeneratedOption[];
  createdAt: number;
  reusePayload?: Record<string, string>;
}

export interface FavoriteItem {
  id: string;
  toolId: ToolId;
  toolTitle: string;
  label: string;
  tone: string;
  language: string;
  text: string;
  subject?: string;
  folder: string;
  createdAt: number;
}

export interface MemoryNote {
  id: string;
  content: string;
  createdAt: number;
}

export interface UserPreferences {
  writingStyle: string;
  defaultLanguage: string;
  defaultTone: string;
  preferredTones: string[];
  personalizationEnabled: boolean;
  notificationsEnabled: boolean;
  darkMode: boolean;
}

export interface UserProfile {
  name: string;
  email: string;
  role: string;
}

export interface AppStateSnapshot {
  hasCompletedOnboarding: boolean;
  profile: UserProfile;
  preferences: UserPreferences;
  memory: MemoryNote[];
  history: HistoryItem[];
  favorites: FavoriteItem[];
}
