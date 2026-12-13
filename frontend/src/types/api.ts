export type UserRole = 'learner' | 'admin';

export interface User {
  userId: number;
  username: string;
  email: string;
  role: UserRole;
  preferredLanguage: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
  preferredLanguage?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface HealthResponse {
  status: string;
  service: string;
}

export interface Topic {
  topicId: number;
  title: string;
  description: string;
  difficultyLevel: 'beginner' | 'intermediate' | 'advanced';
  languageCode: string;
}

export interface TopicsResponse {
  topics: Topic[];
}

export interface TranslateRequest {
  text: string;
  sourceLang: string;
  targetLang: string;
}

export interface TranslateResponse {
  translatedText: string;
  sourceLang: string;
  targetLang: string;
  provider: 'gemini' | 'fallback';
}

export interface ConversationSession {
  sessionId: number;
  userId: number;
  topicId: number;
  languageCode: string;
  startedAt: string;
  endedAt: string | null;
}

export interface GrammarFeedback {
  feedbackId: number;
  messageId: number;
  originalText: string;
  suggestedCorrection: string;
  explanation: string;
  category: string;
}

export interface Message {
  messageId: number;
  sessionId: number;
  senderType: 'learner' | 'ai';
  contentText: string;
  timestamp: string;
  feedback?: GrammarFeedback[];
}

export interface CreateSessionRequest {
  topicId: number;
  languageCode?: string;
}

export interface CreateSessionResponse {
  session: ConversationSession;
}

export interface SendMessageRequest {
  contentText: string;
}

export interface SendMessageResponse {
  userMessage: Message;
  aiMessage: Message;
  feedback: GrammarFeedback[];
  provider: 'gemini' | 'fallback';
}

export interface SessionDetailResponse {
  session: ConversationSession;
  messages: Message[];
}

export interface LocalSessionEntry {
  sessionId: number;
  userId: number;
  topicId: number;
  topicTitle: string;
  languageCode: string;
  startedAt: string;
  lastMessagePreview?: string;
}

export interface TranslationHistoryItem {
  id: string;
  sourceText: string;
  translatedText: string;
  sourceLang: string;
  targetLang: string;
  provider: 'gemini' | 'fallback';
  topicId?: number;
  topicTitle?: string;
  createdAt: string;
}
