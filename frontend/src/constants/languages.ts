export interface LanguageOption {
  code: string;
  label: string;
  nativeName: string;
}

// Mirrors SUPPORTED_LANGUAGES in backend/src/services/geminiService.ts
export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  { code: 'tr', label: 'Türkçe', nativeName: 'Türkçe' },
  { code: 'en', label: 'İngilizce', nativeName: 'English' },
  { code: 'es', label: 'İspanyolca', nativeName: 'Español' },
  { code: 'fr', label: 'Fransızca', nativeName: 'Français' },
  { code: 'de', label: 'Almanca', nativeName: 'Deutsch' },
  { code: 'it', label: 'İtalyanca', nativeName: 'Italiano' },
  { code: 'pt', label: 'Portekizce', nativeName: 'Português' },
  { code: 'ru', label: 'Rusça', nativeName: 'Русский' },
  { code: 'ja', label: 'Japonca', nativeName: '日本語' },
  { code: 'ko', label: 'Korece', nativeName: '한국어' },
  { code: 'zh', label: 'Çince', nativeName: '中文' },
  { code: 'ar', label: 'Arapça', nativeName: 'العربية' },
];

export function getLanguageLabel(code: string): string {
  const found = SUPPORTED_LANGUAGES.find((l) => l.code === code.toLowerCase());
  return found ? `${found.label} (${found.code.toUpperCase()})` : code.toUpperCase();
}
