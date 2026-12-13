import { FormEvent, useState } from 'react';
import {
  AlertCircle,
  Clock,
  Hash,
  History,
  Lock,
  MessageSquare,
  Plus,
  Send,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { getLanguageLabel } from '../constants/languages';
import type {
  GrammarFeedback,
  LocalSessionEntry,
  Message,
  Topic,
  TranslationHistoryItem,
  User,
} from '../types/api';

interface SessionsSidebarProps {
  user: User | null;
  topics: Topic[];
  selectedTopic: Topic | null;
  sessions: LocalSessionEntry[];
  activeSession: LocalSessionEntry | null;
  activeMessages: Message[];
  feedbackByMessageId: Record<number, GrammarFeedback[]>;
  loadingSession: boolean;
  sendingMessage: boolean;
  creatingSession: boolean;
  sessionError: string | null;
  translationHistory: TranslationHistoryItem[];
  onOpenAuth: () => void;
  onCreateSession: (topicId: number, languageCode: string) => Promise<void>;
  onSelectSession: (sessionId: number) => Promise<void>;
  onOpenSessionById: (sessionId: number) => Promise<void>;
  onRemoveLocalSession: (sessionId: number) => void;
  onSendMessage: (contentText: string) => Promise<void>;
  onSelectTranslationItem: (item: TranslationHistoryItem) => void;
  onClearTranslationHistory: () => void;
}

export function SessionsSidebar({
  user,
  topics,
  selectedTopic,
  sessions,
  activeSession,
  activeMessages,
  feedbackByMessageId,
  loadingSession,
  sendingMessage,
  creatingSession,
  sessionError,
  translationHistory,
  onOpenAuth,
  onCreateSession,
  onSelectSession,
  onOpenSessionById,
  onRemoveLocalSession,
  onSendMessage,
  onSelectTranslationItem,
  onClearTranslationHistory,
}: SessionsSidebarProps) {
  const [activeTab, setActiveTab] = useState<'sessions' | 'translations'>(
    'sessions'
  );
  const [messageInput, setMessageInput] = useState('');
  const [lookupId, setLookupId] = useState('');

  const handleMessageSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = messageInput.trim();
    if (!trimmed) return;
    await onSendMessage(trimmed);
    setMessageInput('');
  };

  const handleLookupSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const parsed = Number(lookupId.trim());
    if (!Number.isInteger(parsed) || parsed <= 0) return;
    await onOpenSessionById(parsed);
    setLookupId('');
  };

  return (
    <aside className="card sidebar-card">
      <div className="sidebar-tabs">
        <button
          type="button"
          className={`sidebar-tab ${activeTab === 'sessions' ? 'active' : ''}`}
          onClick={() => setActiveTab('sessions')}
        >
          <MessageSquare size={15} />
          Oturumlar ({sessions.length})
        </button>
        <button
          type="button"
          className={`sidebar-tab ${activeTab === 'translations' ? 'active' : ''}`}
          onClick={() => setActiveTab('translations')}
        >
          <History size={15} />
          Çeviri Geçmişi ({translationHistory.length})
        </button>
      </div>

      {activeTab === 'sessions' ? (
        <div className="sidebar-body">
          {!user ? (
            <div className="auth-gate">
              <Lock size={24} className="accent-icon" />
              <h4>Oturumlar için giriş yapın</h4>
              <p className="muted-text">
                <code>/sessions</code> endpoint&apos;leri JWT Bearer token
                gerektirir. Giriş yaptıktan sonra konuşma oturumları
                başlatabilir ve geçmiş mesajlarınızı görebilirsiniz.
              </p>
              <button
                type="button"
                className="btn btn--primary"
                onClick={onOpenAuth}
              >
                Giriş Yap / Kayıt Ol
              </button>
            </div>
          ) : (
            <>
              <div className="session-controls">
                <button
                  type="button"
                  className="btn btn--primary btn--sm btn--full"
                  disabled={creatingSession || topics.length === 0}
                  onClick={() => {
                    const targetTopic = selectedTopic ?? topics[0];
                    if (targetTopic) {
                      void onCreateSession(
                        targetTopic.topicId,
                        targetTopic.languageCode || user.preferredLanguage || 'en'
                      );
                    }
                  }}
                >
                  <Plus size={15} />
                  {creatingSession
                    ? 'Oturum Açılıyor...'
                    : `Yeni Oturum (${(selectedTopic ?? topics[0])?.title ?? 'Konu Yok'})`}
                </button>

                <form onSubmit={handleLookupSubmit} className="lookup-form">
                  <div className="lookup-input-wrap">
                    <Hash size={13} />
                    <input
                      type="number"
                      min={1}
                      placeholder="Session ID aç (örn. 1)"
                      value={lookupId}
                      onChange={(e) => setLookupId(e.target.value)}
                    />
                  </div>
                  <button
                    type="submit"
                    className="btn btn--secondary btn--sm"
                    disabled={!lookupId.trim() || loadingSession}
                  >
                    Getir
                  </button>
                </form>
              </div>

              {sessionError && (
                <div className="alert alert--error" role="alert">
                  <AlertCircle size={15} />
                  <span>{sessionError}</span>
                </div>
              )}

              <div className="session-list">
                {sessions.length === 0 ? (
                  <div className="empty-inline">
                    Henüz kayıtlı oturum yok. Yukarıdan yeni bir oturum başlatın.
                  </div>
                ) : (
                  sessions.map((s) => {
                    const isActive = activeSession?.sessionId === s.sessionId;
                    return (
                      <div
                        key={s.sessionId}
                        className={`session-item ${isActive ? 'session-item--active' : ''}`}
                      >
                        <button
                          type="button"
                          className="session-item-btn"
                          onClick={() => void onSelectSession(s.sessionId)}
                        >
                          <div className="session-item-top">
                            <span className="session-title">
                              #{s.sessionId} · {s.topicTitle}
                            </span>
                            <span className="code-tag">
                              {s.languageCode.toUpperCase()}
                            </span>
                          </div>
                          {s.lastMessagePreview && (
                            <p className="session-preview">
                              {s.lastMessagePreview}
                            </p>
                          )}
                          <span className="session-time">
                            <Clock size={11} />
                            {new Date(s.startedAt).toLocaleString('tr-TR')}
                          </span>
                        </button>
                        <button
                          type="button"
                          className="icon-btn icon-btn--danger"
                          title="Listeden kaldır"
                          onClick={() => onRemoveLocalSession(s.sessionId)}
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    );
                  })
                )}
              </div>

              {activeSession && (
                <div className="session-chat">
                  <div className="session-chat-header">
                    <div>
                      <strong>Oturum #{activeSession.sessionId}</strong>
                      <span className="muted-text">
                        {' '}
                        · {activeSession.topicTitle} (
                        {activeSession.languageCode.toUpperCase()})
                      </span>
                    </div>
                  </div>

                  <div className="chat-messages">
                    {loadingSession ? (
                      <div className="empty-inline">Mesajlar yükleniyor...</div>
                    ) : activeMessages.length === 0 ? (
                      <div className="empty-inline">
                        Konuşmayı başlatmak için bir cümle gönderin.
                      </div>
                    ) : (
                      activeMessages.map((msg) => {
                        const msgFeedback =
                          msg.feedback ?? feedbackByMessageId[msg.messageId] ?? [];
                        return (
                          <div
                            key={msg.messageId}
                            className={`chat-bubble chat-bubble--${msg.senderType}`}
                          >
                            <div className="chat-bubble-meta">
                              <span>
                                {msg.senderType === 'learner' ? 'Siz' : 'AI Tutor'}
                              </span>
                              <span>
                                {new Date(msg.timestamp).toLocaleTimeString(
                                  'tr-TR',
                                  {
                                    hour: '2-digit',
                                    minute: '2-digit',
                                  }
                                )}
                              </span>
                            </div>
                            <p className="chat-text">{msg.contentText}</p>
                            {msgFeedback.length > 0 && (
                              <div className="feedback-list">
                                {msgFeedback.map((fb) => (
                                  <div
                                    key={fb.feedbackId}
                                    className="feedback-card"
                                  >
                                    <div className="feedback-badge">
                                      <Sparkles size={11} />
                                      <span>{fb.category}</span>
                                    </div>
                                    <p className="feedback-suggestion">
                                      Öneri:{' '}
                                      <strong>{fb.suggestedCorrection}</strong>
                                    </p>
                                    <p className="feedback-explanation">
                                      {fb.explanation}
                                    </p>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        );
                      })
                    )}
                  </div>

                  <form onSubmit={handleMessageSubmit} className="chat-input-form">
                    <input
                      type="text"
                      placeholder="Mesajınızı yazın (örn. I goes to the cafe)..."
                      value={messageInput}
                      onChange={(e) => setMessageInput(e.target.value)}
                      disabled={sendingMessage}
                    />
                    <button
                      type="submit"
                      className="btn btn--primary btn--sm"
                      disabled={sendingMessage || !messageInput.trim()}
                    >
                      <Send size={14} />
                    </button>
                  </form>
                </div>
              )}
            </>
          )}
        </div>
      ) : (
        <div className="sidebar-body">
          <div className="history-header-row">
            <span className="muted-text">Son çevirileriniz</span>
            {translationHistory.length > 0 && (
              <button
                type="button"
                className="btn btn--ghost btn--sm"
                onClick={onClearTranslationHistory}
              >
                <Trash2 size={13} />
                Temizle
              </button>
            )}
          </div>

          <div className="session-list">
            {translationHistory.length === 0 ? (
              <div className="empty-inline">
                Henüz çeviri geçmişi yok. Çeviri Stüdyosu&apos;ndan bir metin
                çevirin.
              </div>
            ) : (
              translationHistory.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="history-item"
                  onClick={() => onSelectTranslationItem(item)}
                >
                  <div className="history-item-top">
                    <span className="code-tag">
                      {getLanguageLabel(item.sourceLang)} →{' '}
                      {getLanguageLabel(item.targetLang)}
                    </span>
                    <span className="muted-text">
                      {new Date(item.createdAt).toLocaleTimeString('tr-TR', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                  <p className="history-source">{item.sourceText}</p>
                  <p className="history-target">{item.translatedText}</p>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </aside>
  );
}
