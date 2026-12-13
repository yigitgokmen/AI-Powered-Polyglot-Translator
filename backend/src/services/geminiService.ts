import { env } from '../config/env';

export interface TranslationResult {
  translatedText: string;
  sourceLang: string;
  targetLang: string;
  provider: 'gemini' | 'fallback';
}

export interface FeedbackItem {
  originalText: string;
  suggestedCorrection: string;
  explanation: string;
  category: string;
}

export interface DialogueResult {
  aiReply: string;
  feedback: FeedbackItem[];
  provider: 'gemini' | 'fallback';
}

const SUPPORTED_LANGUAGES = new Set([
  'en', 'tr', 'es', 'fr', 'de', 'it', 'pt', 'ru', 'ja', 'ko', 'zh', 'ar',
]);

export function isSupportedLanguage(code: string): boolean {
  return SUPPORTED_LANGUAGES.has(code.toLowerCase());
}

function hasLiveGeminiKey(): boolean {
  return Boolean(
    env.geminiApiKey &&
      env.geminiApiKey !== 'your_gemini_api_key_here' &&
      process.env.NODE_ENV !== 'test'
  );
}

export function parseGrammarFeedback(userText: string): FeedbackItem[] {
  const trimmed = userText.trim();
  const feedback: FeedbackItem[] = [];

  if (/\bi\s+goes\b/i.test(trimmed)) {
    feedback.push({
      originalText: trimmed,
      suggestedCorrection: trimmed.replace(/\bi\s+goes\b/i, 'I go'),
      explanation: 'Use base verb "go" with the first-person subject "I".',
      category: 'subject-verb-agreement',
    });
  } else if (trimmed.length > 0 && !/[.!?]$/.test(trimmed)) {
    feedback.push({
      originalText: trimmed,
      suggestedCorrection: `${trimmed}.`,
      explanation: 'Consider ending the sentence with proper punctuation.',
      category: 'punctuation',
    });
  }

  return feedback;
}

async function callGemini(prompt: string): Promise<string | null> {
  if (!hasLiveGeminiKey()) return null;

  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(env.geminiApiKey)}`;
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
      }),
    });

    if (!response.ok) return null;
    const data = (await response.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    return data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || null;
  } catch {
    return null;
  }
}

export async function translateText(
  text: string,
  sourceLang: string,
  targetLang: string
): Promise<TranslationResult> {
  const prompt = `Translate the following text from ${sourceLang} to ${targetLang}. Return only the translated text:\n\n${text}`;
  const liveOutput = await callGemini(prompt);

  if (liveOutput) {
    return {
      translatedText: liveOutput,
      sourceLang,
      targetLang,
      provider: 'gemini',
    };
  }

  return {
    translatedText: `[${targetLang.toUpperCase()}] ${text.trim()}`,
    sourceLang,
    targetLang,
    provider: 'fallback',
  };
}

export async function generateDialogueAndFeedback(
  userText: string,
  topicTitle: string,
  languageCode: string
): Promise<DialogueResult> {
  const feedback = parseGrammarFeedback(userText);
  const prompt = `You are a friendly language tutor practicing "${topicTitle}" in ${languageCode}. Reply concisely to: "${userText}"`;
  const liveReply = await callGemini(prompt);

  if (liveReply) {
    return { aiReply: liveReply, feedback, provider: 'gemini' };
  }

  return {
    aiReply: `Great point about "${topicTitle}"! Could you tell me more in ${languageCode.toUpperCase()}?`,
    feedback,
    provider: 'fallback',
  };
}