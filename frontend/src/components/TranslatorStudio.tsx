import { KeyboardEvent, useState } from 'react';
import {
  AlertCircle,
  ArrowLeftRight,
  Check,
  Copy,
  Eraser,
  Info,
  Languages,
  Send,
  Sparkles,
} from 'lucide-react';
import { api, ApiError } from '../api/client';
import { SUPPORTED_LANGUAGES } from '../constants/languages';
import type { Topic, TranslateResponse } from '../types/api';

interface TranslatorStudioProps {
  selectedTopic: Topic | null;
  sourceText: string;
  sourceLang: string;
  targetLang: string;
  onSourceTextChange: (value: string) => void;
  onSourceLangChange: (value: string) => void;
  onTargetLangChange: (value: string) => void;
  onTranslated: (
    sourceText: string,
    result: TranslateResponse,
    topic: Topic | null
  ) => void;
  lastResult: TranslateResponse | null;
}

export function TranslatorStudio({
  selectedTopic,
  sourceText,
  sourceLang,
  targetLang,
  onSourceTextChange,
  onSourceLangChange,
  onTargetLangChange,
  onTranslated,
  lastResult,
}: TranslatorStudioProps) {
  const [translating, setTranslating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleSwapLanguages = () => {
    const prevSource = sourceLang;
    onSourceLangChange(targetLang);
    onTargetLangChange(prevSource);
    setError(null);
  };

  const handleTranslate = async () => {
    setError(null);

    const trimmed = sourceText.trim();
    if (!trimmed) {
      setError('Lütfen çevrilecek bir metin girin.');
      return;
    }

    setTranslating(true);
    try {
      const result = await api.translate({
        text: trimmed,
        sourceLang,
        targetLang,
      });
      onTranslated(trimmed, result, selectedTopic);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError('Çeviri isteği sırasında beklenmeyen bir hata oluştu.');
      }
    } finally {
      setTranslating(false);
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      void handleTranslate();
    }
  };

  const handleCopy = async () => {
    if (!lastResult?.translatedText) return;
    try {
      await navigator.clipboard.writeText(lastResult.translatedText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setError('Panoya kopyalama tarayıcı tarafından engellendi.');
    }
  };

  return (
    <section className="card studio-card">
      <div className="card-header-row">
        <div className="card-title-group">
          <Languages size={19} className="accent-icon" />
          <div>
            <h2>Çeviri Stüdyosu</h2>
            <p className="muted-text">
              {selectedTopic ? (
                <>
                  Seçili konu: <strong>{selectedTopic.title}</strong>
                </>
              ) : (
                'Kaynak ve hedef dili seçip metninizi anında çevirin.'
              )}
            </p>
          </div>
        </div>
        <span className="shortcut-hint">Ctrl/⌘ + Enter</span>
      </div>

      {error && (
        <div className="alert alert--error" role="alert">
          <AlertCircle size={16} />
          <span>{error}</span>
        </div>
      )}

      <div className="lang-bar">
        <div className="lang-select-wrap">
          <label htmlFor="source-lang">Kaynak Dil</label>
          <select
            id="source-lang"
            value={sourceLang}
            onChange={(e) => onSourceLangChange(e.target.value)}
          >
            {SUPPORTED_LANGUAGES.map((lang) => (
              <option key={lang.code} value={lang.code}>
                {lang.label} — {lang.nativeName} ({lang.code.toUpperCase()})
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          className="swap-btn"
          onClick={handleSwapLanguages}
          title="Dilleri değiştir"
          aria-label="Kaynak ve hedef dili değiştir"
        >
          <ArrowLeftRight size={16} />
        </button>

        <div className="lang-select-wrap">
          <label htmlFor="target-lang">Hedef Dil</label>
          <select
            id="target-lang"
            value={targetLang}
            onChange={(e) => onTargetLangChange(e.target.value)}
          >
            {SUPPORTED_LANGUAGES.map((lang) => (
              <option key={lang.code} value={lang.code}>
                {lang.label} — {lang.nativeName} ({lang.code.toUpperCase()})
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="translator-panes">
        <div className="pane">
          <div className="pane-header">
            <span>Kaynak Metin</span>
            <span className="muted-text">{sourceText.length} karakter</span>
          </div>
          <textarea
            className="studio-textarea"
            placeholder={
              selectedTopic
                ? `"${selectedTopic.title}" bağlamında bir cümle yazın...`
                : 'Çevirmek istediğiniz metni buraya yazın...'
            }
            value={sourceText}
            onChange={(e) => onSourceTextChange(e.target.value)}
            onKeyDown={handleKeyDown}
          />
          <div className="pane-actions">
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              onClick={() => {
                onSourceTextChange('');
                setError(null);
              }}
              disabled={!sourceText}
            >
              <Eraser size={14} />
              Temizle
            </button>
            <button
              type="button"
              className="btn btn--primary"
              onClick={() => void handleTranslate()}
              disabled={translating}
            >
              <Send size={15} />
              {translating ? 'Çevriliyor...' : 'Çevir'}
            </button>
          </div>
        </div>

        <div className="pane pane--output">
          <div className="pane-header">
            <span>Çeviri Sonucu</span>
            {lastResult && (
              <span className={`provider-pill provider-pill--${lastResult.provider}`}>
                <Sparkles size={12} />
                {lastResult.provider === 'gemini' ? 'Gemini AI' : 'Fallback Modu'}
              </span>
            )}
          </div>
          <textarea
            className="studio-textarea studio-textarea--readonly"
            readOnly
            value={lastResult?.translatedText ?? ''}
            placeholder="Çeviri sonucu burada görünecektir..."
          />
          <div className="pane-actions">
            {lastResult?.provider === 'fallback' ? (
              <span className="fallback-note">
                <Info size={13} />
                Backend <code>GEMINI_API_KEY</code> olmadan fallback yanıtı döndürdü.
              </span>
            ) : (
              <span />
            )}
            <button
              type="button"
              className="btn btn--secondary btn--sm"
              onClick={() => void handleCopy()}
              disabled={!lastResult?.translatedText}
            >
              {copied ? <Check size={14} /> : <Copy size={14} />}
              {copied ? 'Kopyalandı' : 'Kopyala'}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
