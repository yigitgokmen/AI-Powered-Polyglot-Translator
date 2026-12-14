import { useCallback, useEffect, useState } from 'react';
import { Globe, LogIn, LogOut, ShieldCheck, UserPlus } from 'lucide-react';
import { api, ApiError } from './api/client';
import { AuthModal } from './components/AuthModal';
import { HealthBadge, type HealthStatus } from './components/HealthBadge';
import { SessionsSidebar } from './components/SessionsSidebar';
import { TopicSelector } from './components/TopicSelector';
import { TranslatorStudio } from './components/TranslatorStudio';
import type {
  GrammarFeedback,
  HealthResponse,
  LocalSessionEntry,
  Message,
  Topic,
  TranslateResponse,
  TranslationHistoryItem,
  User,
} from './types/api';
import {
  clearAuthSession,
  getStoredSessions,
  getStoredToken,
  getStoredUser,
  getTranslationHistory,
  saveAuthSession,
  saveStoredSessions,
  saveTranslationHistory,
} from './utils/storage';

export function App() {
  // Health state
  const [healthStatus, setHealthStatus] = useState<HealthStatus>('checking');
  const [healthInfo, setHealthInfo] = useState<HealthResponse | null>(null);
  const [lastCheckedAt, setLastCheckedAt] = useState<string | null>(null);

  // Auth state
  const [user, setUser] = useState<User | null>(() => {
    const token = getStoredToken();
    return token ? getStoredUser() : null;
  });
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'register'>(
    'login'
  );

  // Topics state
  const [topics, setTopics] = useState<Topic[]>([]);
  const [selectedTopic, setSelectedTopic] = useState<Topic | null>(null);
  const [topicsLoading, setTopicsLoading] = useState(false);
  const [topicsError, setTopicsError] = useState<string | null>(null);

  // Translator state
  const [sourceText, setSourceText] = useState('');
  const [sourceLang, setSourceLang] = useState('tr');
  const [targetLang, setTargetLang] = useState('en');
  const [lastTranslation, setLastTranslation] =
    useState<TranslateResponse | null>(null);
  const [translationHistory, setTranslationHistory] = useState<
    TranslationHistoryItem[]
  >(() => getTranslationHistory(getStoredUser()?.userId));

  // Sessions state
  const [sessions, setSessions] = useState<LocalSessionEntry[]>(() => {
    const currentUser = getStoredUser();
    return currentUser ? getStoredSessions(currentUser.userId) : [];
  });
  const [activeSession, setActiveSession] = useState<LocalSessionEntry | null>(
    null
  );
  const [activeMessages, setActiveMessages] = useState<Message[]>([]);
  const [feedbackByMessageId, setFeedbackByMessageId] = useState<
    Record<number, GrammarFeedback[]>
  >({});
  const [loadingSession, setLoadingSession] = useState(false);
  const [creatingSession, setCreatingSession] = useState(false);
  const [sendingMessage, setSendingMessage] = useState(false);
  const [sessionError, setSessionError] = useState<string | null>(null);

  const checkHealth = useCallback(async () => {
    setHealthStatus((prev) => (prev === 'online' ? 'online' : 'checking'));
    try {
      const info = await api.getHealth();
      setHealthInfo(info);
      setHealthStatus(info.status === 'ok' ? 'online' : 'offline');
      setLastCheckedAt(new Date().toLocaleTimeString('tr-TR'));
    } catch {
      setHealthInfo(null);
      setHealthStatus('offline');
      setLastCheckedAt(new Date().toLocaleTimeString('tr-TR'));
    }
  }, []);

  const loadTopics = useCallback(async () => {
    setTopicsLoading(true);
    setTopicsError(null);
    try {
      const data = await api.getTopics();
      setTopics(data.topics);
      setSelectedTopic((prev) => {
        if (!prev) return data.topics[0] ?? null;
        return data.topics.find((t) => t.topicId === prev.topicId) ?? null;
      });
    } catch (err) {
      setTopicsError(
        err instanceof ApiError
          ? err.message
          : 'Konular yüklenirken hata oluştu.'
      );
    } finally {
      setTopicsLoading(false);
    }
  }, []);

  useEffect(() => {
    void checkHealth();
    void loadTopics();
    const intervalId = window.setInterval(() => {
      void checkHealth();
    }, 15000);
    return () => window.clearInterval(intervalId);
  }, [checkHealth, loadTopics]);

  const handleAuthSuccess = (token: string, nextUser: User) => {
    saveAuthSession(token, nextUser);
    setUser(nextUser);
    setSessions(getStoredSessions(nextUser.userId));
    setTranslationHistory(getTranslationHistory(nextUser.userId));
    setActiveSession(null);
    setActiveMessages([]);
    setSessionError(null);
  };

  const handleLogout = () => {
    clearAuthSession();
    setUser(null);
    setSessions([]);
    setActiveSession(null);
    setActiveMessages([]);
    setFeedbackByMessageId({});
    setSessionError(null);
    setTranslationHistory(getTranslationHistory(undefined));
  };

  const handleUnauthorized = () => {
    handleLogout();
    setSessionError(
      'Oturum anahtarınız geçersiz veya süresi dolmuş. Lütfen tekrar giriş yapın.'
    );
    setAuthModalMode('login');
    setAuthModalOpen(true);
  };

  const handleTranslated = (
    text: string,
    result: TranslateResponse,
    topic: Topic | null
  ) => {
    setLastTranslation(result);
    const entry: TranslationHistoryItem = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      sourceText: text,
      translatedText: result.translatedText,
      sourceLang: result.sourceLang,
      targetLang: result.targetLang,
      provider: result.provider,
      topicId: topic?.topicId,
      topicTitle: topic?.title,
      createdAt: new Date().toISOString(),
    };
    setTranslationHistory((prev) => {
      const next = [entry, ...prev].slice(0, 50);
      saveTranslationHistory(next, user?.userId);
      return next;
    });
  };

  const handleCreateSession = async (
    topicId: number,
    languageCode: string
  ) => {
    if (!user) {
      setAuthModalMode('login');
      setAuthModalOpen(true);
      return;
    }

    setCreatingSession(true);
    setSessionError(null);
    try {
      const { session } = await api.createSession({ topicId, languageCode });
      const topicTitle =
        topics.find((t) => t.topicId === session.topicId)?.title ??
        `Konu #${session.topicId}`;

      const entry: LocalSessionEntry = {
        sessionId: session.sessionId,
        userId: session.userId,
        topicId: session.topicId,
        topicTitle,
        languageCode: session.languageCode,
        startedAt: session.startedAt,
      };

      setSessions((prev) => {
        const filtered = prev.filter((s) => s.sessionId !== entry.sessionId);
        const next = [entry, ...filtered];
        saveStoredSessions(user.userId, next);
        return next;
      });
      setActiveSession(entry);
      setActiveMessages([]);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        handleUnauthorized();
      } else {
        setSessionError(
          err instanceof ApiError
            ? err.message
            : 'Oturum oluşturulurken bir hata oluştu.'
        );
      }
    } finally {
      setCreatingSession(false);
    }
  };

  const loadSessionDetail = async (sessionId: number) => {
    if (!user) {
      setAuthModalMode('login');
      setAuthModalOpen(true);
      return;
    }

    setLoadingSession(true);
    setSessionError(null);
    try {
      const { session, messages } = await api.getSession(sessionId);
      const topicTitle =
        topics.find((t) => t.topicId === session.topicId)?.title ??
        `Konu #${session.topicId}`;

      const lastMsg = messages[messages.length - 1];
      const entry: LocalSessionEntry = {
        sessionId: session.sessionId,
        userId: session.userId,
        topicId: session.topicId,
        topicTitle,
        languageCode: session.languageCode,
        startedAt: session.startedAt,
        lastMessagePreview: lastMsg?.contentText,
      };

      setSessions((prev) => {
        const idx = prev.findIndex((s) => s.sessionId === entry.sessionId);
        const next =
          idx >= 0
            ? prev.map((s) => (s.sessionId === entry.sessionId ? entry : s))
            : [entry, ...prev];
        saveStoredSessions(user.userId, next);
        return next;
      });
      setActiveSession(entry);
      setActiveMessages(messages);
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.status === 401) {
          handleUnauthorized();
          return;
        }
        if (err.status === 404) {
          setSessionError(
            `Oturum #${sessionId} sunucu belleğinde bulunamadı (backend yeniden başlatılmış olabilir).`
          );
          return;
        }
        setSessionError(err.message);
      } else {
        setSessionError('Oturum detayları alınırken hata oluştu.');
      }
    } finally {
      setLoadingSession(false);
    }
  };

  const handleRemoveLocalSession = (sessionId: number) => {
    if (!user) return;
    setSessions((prev) => {
      const next = prev.filter((s) => s.sessionId !== sessionId);
      saveStoredSessions(user.userId, next);
      return next;
    });
    if (activeSession?.sessionId === sessionId) {
      setActiveSession(null);
      setActiveMessages([]);
    }
  };

  const handleSendMessage = async (contentText: string) => {
    if (!user || !activeSession) return;

    setSendingMessage(true);
    setSessionError(null);
    try {
      const res = await api.sendSessionMessage(activeSession.sessionId, {
        contentText,
      });

      setActiveMessages((prev) => [...prev, res.userMessage, res.aiMessage]);
      if (res.feedback.length > 0) {
        setFeedbackByMessageId((prev) => ({
          ...prev,
          [res.userMessage.messageId]: res.feedback,
        }));
      }

      setSessions((prev) => {
        const next = prev.map((s) =>
          s.sessionId === activeSession.sessionId
            ? { ...s, lastMessagePreview: res.aiMessage.contentText }
            : s
        );
        saveStoredSessions(user.userId, next);
        return next;
      });
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        handleUnauthorized();
      } else {
        setSessionError(
          err instanceof ApiError
            ? err.message
            : 'Mesaj gönderilirken hata oluştu.'
        );
      }
    } finally {
      setSendingMessage(false);
    }
  };

  const handleSelectTranslationItem = (item: TranslationHistoryItem) => {
    setSourceLang(item.sourceLang);
    setTargetLang(item.targetLang);
    setSourceText(item.sourceText);
    setLastTranslation({
      translatedText: item.translatedText,
      sourceLang: item.sourceLang,
      targetLang: item.targetLang,
      provider: item.provider,
    });
  };

  const handleClearTranslationHistory = () => {
    setTranslationHistory([]);
    saveTranslationHistory([], user?.userId);
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-left">
          <div className="brand">
            <div className="brand-logo">
              <Globe size={20} />
            </div>
            <div>
              <h1>Polyglot AI</h1>
              <span className="brand-sub">Çeviri & Konuşma Stüdyosu</span>
            </div>
          </div>

          <HealthBadge
            status={healthStatus}
            healthInfo={healthInfo}
            lastCheckedAt={lastCheckedAt}
            onRefresh={() => void checkHealth()}
          />
        </div>

        <div className="topbar-right">
          {user ? (
            <div className="user-pill">
              <ShieldCheck size={15} className="accent-icon" />
              <div className="user-pill-info">
                <strong>{user.username}</strong>
                <span>
                  {user.email} · {user.role}
                </span>
              </div>
              <button
                type="button"
                className="btn btn--ghost btn--sm"
                onClick={handleLogout}
              >
                <LogOut size={14} />
                Çıkış
              </button>
            </div>
          ) : (
            <div className="auth-buttons">
              <button
                type="button"
                className="btn btn--secondary btn--sm"
                onClick={() => {
                  setAuthModalMode('login');
                  setAuthModalOpen(true);
                }}
              >
                <LogIn size={14} />
                Giriş Yap
              </button>
              <button
                type="button"
                className="btn btn--primary btn--sm"
                onClick={() => {
                  setAuthModalMode('register');
                  setAuthModalOpen(true);
                }}
              >
                <UserPlus size={14} />
                Kayıt Ol
              </button>
            </div>
          )}
        </div>
      </header>

      <main className="main-layout">
        <div className="primary-column">
          <TopicSelector
            topics={topics}
            selectedTopic={selectedTopic}
            loading={topicsLoading}
            error={topicsError}
            onSelectTopic={setSelectedTopic}
            onReload={() => void loadTopics()}
            onStartSessionWithTopic={(topic) =>
              void handleCreateSession(
                topic.topicId,
                topic.languageCode || user?.preferredLanguage || 'en'
              )
            }
            startingSession={creatingSession}
          />

          <TranslatorStudio
            selectedTopic={selectedTopic}
            sourceText={sourceText}
            sourceLang={sourceLang}
            targetLang={targetLang}
            onSourceTextChange={setSourceText}
            onSourceLangChange={setSourceLang}
            onTargetLangChange={setTargetLang}
            onTranslated={handleTranslated}
            lastResult={lastTranslation}
          />
        </div>

        <SessionsSidebar
          user={user}
          topics={topics}
          selectedTopic={selectedTopic}
          sessions={sessions}
          activeSession={activeSession}
          activeMessages={activeMessages}
          feedbackByMessageId={feedbackByMessageId}
          loadingSession={loadingSession}
          sendingMessage={sendingMessage}
          creatingSession={creatingSession}
          sessionError={sessionError}
          translationHistory={translationHistory}
          onOpenAuth={() => {
            setAuthModalMode('login');
            setAuthModalOpen(true);
          }}
          onCreateSession={handleCreateSession}
          onSelectSession={loadSessionDetail}
          onOpenSessionById={loadSessionDetail}
          onRemoveLocalSession={handleRemoveLocalSession}
          onSendMessage={handleSendMessage}
          onSelectTranslationItem={handleSelectTranslationItem}
          onClearTranslationHistory={handleClearTranslationHistory}
        />
      </main>

      <AuthModal
        key={authModalMode + String(authModalOpen)}
        isOpen={authModalOpen}
        initialMode={authModalMode}
        onClose={() => setAuthModalOpen(false)}
        onAuthSuccess={handleAuthSuccess}
      />
    </div>
  );
}

export default App;
