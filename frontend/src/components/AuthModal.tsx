import { FormEvent, useState } from 'react';
import { AlertCircle, LogIn, UserPlus, X } from 'lucide-react';
import { api, ApiError } from '../api/client';
import { SUPPORTED_LANGUAGES } from '../constants/languages';
import type { User } from '../types/api';

interface AuthModalProps {
  isOpen: boolean;
  initialMode?: 'login' | 'register';
  onClose: () => void;
  onAuthSuccess: (token: string, user: User) => void;
}

export function AuthModal({
  isOpen,
  initialMode = 'login',
  onClose,
  onAuthSuccess,
}: AuthModalProps) {
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [preferredLanguage, setPreferredLanguage] = useState('en');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen) return null;

  const switchMode = (nextMode: 'login' | 'register') => {
    setMode(nextMode);
    setError(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (mode === 'register') {
      if (!username.trim()) {
        setError('Kullanıcı adı zorunludur.');
        return;
      }
      if (password.length < 6) {
        setError('Şifre en az 6 karakter olmalıdır.');
        return;
      }
    }

    if (!email.trim() || !password) {
      setError('E-posta ve şifre alanları zorunludur.');
      return;
    }

    setSubmitting(true);
    try {
      const result =
        mode === 'register'
          ? await api.register({
              username: username.trim(),
              email: email.trim(),
              password,
              preferredLanguage,
            })
          : await api.login({
              email: email.trim(),
              password,
            });

      onAuthSuccess(result.token, result.user);
      setPassword('');
      onClose();
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError('Beklenmeyen bir kimlik doğrulama hatası oluştu.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal-card">
        <div className="modal-header">
          <div>
            <h2>{mode === 'login' ? 'Giriş Yap' : 'Yeni Hesap Oluştur'}</h2>
            <p className="muted-text">
              {mode === 'login'
                ? 'Oturum ve konuşma pratiği özelliklerine erişmek için giriş yapın.'
                : 'JWT tabanlı Polyglot AI hesabınızı oluşturun.'}
            </p>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Kapat"
          >
            <X size={18} />
          </button>
        </div>

        <div className="auth-tabs">
          <button
            type="button"
            className={`auth-tab ${mode === 'login' ? 'active' : ''}`}
            onClick={() => switchMode('login')}
          >
            <LogIn size={15} />
            Giriş Yap
          </button>
          <button
            type="button"
            className={`auth-tab ${mode === 'register' ? 'active' : ''}`}
            onClick={() => switchMode('register')}
          >
            <UserPlus size={15} />
            Kayıt Ol
          </button>
        </div>

        {error && (
          <div className="alert alert--error" role="alert">
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="auth-form">
          {mode === 'register' && (
            <div className="field">
              <label htmlFor="auth-username">Kullanıcı Adı</label>
              <input
                id="auth-username"
                type="text"
                placeholder="örn. egeberk"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </div>
          )}

          <div className="field">
            <label htmlFor="auth-email">E-posta</label>
            <input
              id="auth-email"
              type="email"
              placeholder="ornek@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="field">
            <label htmlFor="auth-password">
              Şifre {mode === 'register' ? '(en az 6 karakter)' : ''}
            </label>
            <input
              id="auth-password"
              type="password"
              placeholder="••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={mode === 'register' ? 6 : 1}
            />
          </div>

          {mode === 'register' && (
            <div className="field">
              <label htmlFor="auth-pref-lang">Tercih Edilen Dil</label>
              <select
                id="auth-pref-lang"
                value={preferredLanguage}
                onChange={(e) => setPreferredLanguage(e.target.value)}
              >
                {SUPPORTED_LANGUAGES.map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.label} ({lang.nativeName})
                  </option>
                ))}
              </select>
            </div>
          )}

          <button
            type="submit"
            className="btn btn--primary btn--full"
            disabled={submitting}
          >
            {submitting
              ? 'İşleniyor...'
              : mode === 'login'
                ? 'Giriş Yap'
                : 'Kayıt Ol ve Giriş Yap'}
          </button>
        </form>
      </div>
    </div>
  );
}
