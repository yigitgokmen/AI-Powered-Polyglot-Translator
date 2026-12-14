import { AlertCircle, BookOpen, MessageSquarePlus, RefreshCw } from 'lucide-react';
import type { Topic } from '../types/api';

interface TopicSelectorProps {
  topics: Topic[];
  selectedTopic: Topic | null;
  loading: boolean;
  error: string | null;
  onSelectTopic: (topic: Topic | null) => void;
  onReload: () => void;
  onStartSessionWithTopic: (topic: Topic) => void;
  startingSession: boolean;
}

const DIFFICULTY_LABELS: Record<Topic['difficultyLevel'], string> = {
  beginner: 'Başlangıç',
  intermediate: 'Orta',
  advanced: 'İleri',
};

export function TopicSelector({
  topics,
  selectedTopic,
  loading,
  error,
  onSelectTopic,
  onReload,
  onStartSessionWithTopic,
  startingSession,
}: TopicSelectorProps) {
  return (
    <section className="card topics-card">
      <div className="card-header-row">
        <div className="card-title-group">
          <BookOpen size={18} className="accent-icon" />
          <div>
            <h3>Konuşma & Çeviri Konuları</h3>
            <p className="muted-text">
              <code>GET /topics</code> üzerinden gelen bağlamlardan birini seçin.
            </p>
          </div>
        </div>
        <button
          type="button"
          className="btn btn--ghost btn--sm"
          onClick={onReload}
          disabled={loading}
        >
          <RefreshCw size={14} className={loading ? 'spin' : undefined} />
          Yenile
        </button>
      </div>

      {error && (
        <div className="alert alert--error" role="alert">
          <AlertCircle size={16} />
          <span>{error}</span>
        </div>
      )}

      {!error && loading && topics.length === 0 && (
        <div className="empty-inline">Konular yükleniyor...</div>
      )}

      {!loading && !error && topics.length === 0 && (
        <div className="empty-inline">Henüz tanımlı konu bulunamadı.</div>
      )}

      {topics.length > 0 && (
        <div className="topics-grid">
          {topics.map((topic) => {
            const isSelected = selectedTopic?.topicId === topic.topicId;
            return (
              <div
                key={topic.topicId}
                className={`topic-item ${isSelected ? 'topic-item--selected' : ''}`}
              >
                <button
                  type="button"
                  className="topic-select-btn"
                  onClick={() => onSelectTopic(isSelected ? null : topic)}
                >
                  <div className="topic-top">
                    <span className="topic-title">{topic.title}</span>
                    <span
                      className={`pill pill--${topic.difficultyLevel}`}
                    >
                      {DIFFICULTY_LABELS[topic.difficultyLevel] ||
                        topic.difficultyLevel}
                    </span>
                  </div>
                  <p className="topic-desc">{topic.description}</p>
                  <div className="topic-meta">
                    <span className="code-tag">#{topic.topicId}</span>
                    <span className="code-tag">
                      {topic.languageCode.toUpperCase()}
                    </span>
                  </div>
                </button>

                <button
                  type="button"
                  className="btn btn--secondary btn--sm topic-session-btn"
                  onClick={() => onStartSessionWithTopic(topic)}
                  disabled={startingSession}
                  title="Bu konu ile yeni bir AI pratik oturumu başlat"
                >
                  <MessageSquarePlus size={14} />
                  Oturum Başlat
                </button>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
