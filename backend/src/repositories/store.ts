export type UserRole = 'learner' | 'admin';

export interface User {
  userId: number;
  username: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  preferredLanguage: string;
  createdAt: string;
}

export interface Topic {
  topicId: number;
  title: string;
  description: string;
  difficultyLevel: 'beginner' | 'intermediate' | 'advanced';
  languageCode: string;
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

export interface ConversationSession {
  sessionId: number;
  userId: number;
  topicId: number;
  languageCode: string;
  startedAt: string;
  endedAt: string | null;
}

class InMemoryStore {
  users: User[] = [];
  topics: Topic[] = [];
  sessions: ConversationSession[] = [];
  messages: Message[] = [];
  feedbacks: GrammarFeedback[] = [];

  private nextUserId = 1;
  private nextTopicId = 1;
  private nextSessionId = 1;
  private nextMessageId = 1;
  private nextFeedbackId = 1;

  constructor() {
    this.seed();
  }

  seed(): void {
    this.topics = [
      {
        topicId: this.nextTopicId++,
        title: 'Ordering at a Cafe',
        description: 'Practice polite requests and food vocabulary.',
        difficultyLevel: 'beginner',
        languageCode: 'en',
      },
      {
        topicId: this.nextTopicId++,
        title: 'Job Interview Basics',
        description: 'Introduce yourself and talk about strengths.',
        difficultyLevel: 'intermediate',
        languageCode: 'en',
      },
    ];
  }

  reset(): void {
    this.users = [];
    this.topics = [];
    this.sessions = [];
    this.messages = [];
    this.feedbacks = [];
    this.nextUserId = 1;
    this.nextTopicId = 1;
    this.nextSessionId = 1;
    this.nextMessageId = 1;
    this.nextFeedbackId = 1;
    this.seed();
  }

  createUser(data: Omit<User, 'userId' | 'createdAt'>): User {
    const user: User = {
      ...data,
      userId: this.nextUserId++,
      createdAt: new Date().toISOString(),
    };
    this.users.push(user);
    return user;
  }

  findUserByEmail(email: string): User | undefined {
    return this.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  }

  createTopic(data: Omit<Topic, 'topicId'>): Topic {
    const topic: Topic = { ...data, topicId: this.nextTopicId++ };
    this.topics.push(topic);
    return topic;
  }

  deleteTopic(topicId: number): boolean {
    const idx = this.topics.findIndex((t) => t.topicId === topicId);
    if (idx === -1) return false;
    this.topics.splice(idx, 1);
    return true;
  }

  createSession(userId: number, topicId: number, languageCode: string): ConversationSession {
    const session: ConversationSession = {
      sessionId: this.nextSessionId++,
      userId,
      topicId,
      languageCode,
      startedAt: new Date().toISOString(),
      endedAt: null,
    };
    this.sessions.push(session);
    return session;
  }

  addMessage(sessionId: number, senderType: 'learner' | 'ai', contentText: string): Message {
    const message: Message = {
      messageId: this.nextMessageId++,
      sessionId,
      senderType,
      contentText,
      timestamp: new Date().toISOString(),
    };
    this.messages.push(message);
    return message;
  }

  addFeedback(data: Omit<GrammarFeedback, 'feedbackId'>): GrammarFeedback {
    const fb: GrammarFeedback = { ...data, feedbackId: this.nextFeedbackId++ };
    this.feedbacks.push(fb);
    return fb;
  }
}

export const store = new InMemoryStore();