import { RefreshCw } from 'lucide-react';
import type { HealthResponse } from '../types/api';

export type HealthStatus = 'checking' | 'online' | 'offline';

interface HealthBadgeProps {
  status: HealthStatus;
  healthInfo: HealthResponse | null;
  lastCheckedAt: string | null;
  onRefresh: () => void;
}

export function HealthBadge({
  status,
  healthInfo,
  lastCheckedAt,
  onRefresh,
}: HealthBadgeProps) {
  const statusText =
    status === 'online'
      ? `API Bağlı · ${healthInfo?.service || 'ok'}`
      : status === 'checking'
        ? 'API Kontrol Ediliyor...'
        : 'API Çevrimdışı';

  const title =
    status === 'online'
      ? `Servis: ${healthInfo?.service ?? 'polyglot-translator-api'} | Son kontrol: ${lastCheckedAt ?? '-'}`
      : 'Backend bağlantısı kurulamadı (http://localhost:4499/api/v1/health). Yenilemek için tıklayın.';

  return (
    <button
      type="button"
      onClick={onRefresh}
      title={title}
      className={`health-badge health-badge--${status}`}
    >
      <span className="health-dot" aria-hidden="true" />
      <span className="health-text">{statusText}</span>
      <RefreshCw
        size={13}
        className={status === 'checking' ? 'spin' : undefined}
        aria-hidden="true"
      />
    </button>
  );
}
