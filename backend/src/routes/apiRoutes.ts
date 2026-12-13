import { Router, Request, Response } from 'express';
import { store, UserRole } from '../repositories/store';
import { hashPassword, signToken, verifyPassword } from '../services/authService';
import {
  generateDialogueAndFeedback,
  isSupportedLanguage,
  translateText,
} from '../services/geminiService';
import { authenticateJWT, AuthRequest, requireAdmin } from '../middleware/authMiddleware';

export const apiRouter = Router();

apiRouter.get('/health', (_req: Request, res: Response) => {
  res.status(200).json({ status: 'ok', service: 'polyglot-translator-api' });
});

apiRouter.post('/auth/register', (req: Request, res: Response) => {
  const { username, email, password, preferredLanguage = 'en', role = 'learner' } = req.body ?? {};

  if (!username || !email || !password || String(password).length < 6) {
    res.status(400).json({
      error: 'username, email, and password (min 6 chars) are required.',
    });
    return;
  }

  if (store.findUserByEmail(email)) {
    res.status(409).json({ error: 'An account with this email already exists.' });
    return;
  }

  const safeRole: UserRole = role === 'admin' ? 'admin' : 'learner';
  const user = store.createUser({
    username: String(username).trim(),
    email: String(email).trim().toLowerCase(),
    passwordHash: hashPassword(String(password)),
    role: safeRole,
    preferredLanguage: String(preferredLanguage),
  });

  const token = signToken({ userId: user.userId, email: user.email, role: user.role });
  res.status(201).json({
    token,
    user: {
      userId: user.userId,
      username: user.username,
      email: user.email,
      role: user.role,
      preferredLanguage: user.preferredLanguage,
    },
  });
});

apiRouter.post('/auth/login', (req: Request, res: Response) => {
  const { email, password } = req.body ?? {};

  if (!email || !password) {
    res.status(400).json({ error: 'email and password are required.' });
    return;
  }

  const user = store.findUserByEmail(String(email));
  if (!user || !verifyPassword(String(password), user.passwordHash)) {
    res.status(401).json({ error: 'Invalid email or password.' });
    return;
  }

  const token = signToken({ userId: user.userId, email: user.email, role: user.role });
  res.status(200).json({
    token,
    user: {
      userId: user.userId,
      username: user.username,
      email: user.email,
      role: user.role,
      preferredLanguage: user.preferredLanguage,
    },
  });
});

apiRouter.post('/translate', async (req: Request, res: Response) => {
  const { text, sourceLang = 'en', targetLang } = req.body ?? {};

  if (!text || typeof text !== 'string' || text.trim().length === 0) {
    res.status(400).json({ error: 'text must be a non-empty string.' });
    return;
  }

  if (!targetLang || !isSupportedLanguage(String(sourceLang)) || !isSupportedLanguage(String(targetLang))) {
    res.status(400).json({ error: 'Valid sourceLang and targetLang ISO codes are required.' });
    return;
  }

  const result = await translateText(text, String(sourceLang).toLowerCase(), String(targetLang).toLowerCase());
  res.status(200).json(result);
});

apiRouter.get('/topics', (_req: Request, res: Response) => {
  res.status(200).json({ topics: store.topics });
});

apiRouter.post('/topics', authenticateJWT, requireAdmin, (req: AuthRequest, res: Response) => {
  const { title, description, difficultyLevel = 'beginner', languageCode = 'en' } = req.body ?? {};

  if (!title || !description) {
    res.status(400).json({ error: 'title and description are required.' });
    return;
  }

  const topic = store.createTopic({
    title: String(title).trim(),
    description: String(description).trim(),
    difficultyLevel,
    languageCode: String(languageCode).toLowerCase(),
  });
  res.status(201).json({ topic });
});

apiRouter.delete('/topics/:id', authenticateJWT, requireAdmin, (req: AuthRequest, res: Response) => {
  const topicId = Number(req.params.id);
  const deleted = store.deleteTopic(topicId);
  if (!deleted) {
    res.status(404).json({ error: 'Topic not found.' });
    return;
  }
  res.status(204).send();
});

apiRouter.post('/sessions', authenticateJWT, (req: AuthRequest, res: Response) => {
  const { topicId, languageCode = 'en' } = req.body ?? {};
  const topic = store.topics.find((t) => t.topicId === Number(topicId));

  if (!topic) {
    res.status(404).json({ error: 'Topic not found.' });
    return;
  }

  const session = store.createSession(req.user!.userId, topic.topicId, String(languageCode).toLowerCase());
  res.status(201).json({ session });
});

apiRouter.post('/sessions/:id/messages', authenticateJWT, async (req: AuthRequest, res: Response) => {
  const sessionId = Number(req.params.id);
  const { contentText } = req.body ?? {};

  if (!contentText || typeof contentText !== 'string' || contentText.trim().length === 0) {
    res.status(400).json({ error: 'contentText is required.' });
    return;
  }

  const session = store.sessions.find((s) => s.sessionId === sessionId);
  if (!session) {
    res.status(404).json({ error: 'Session not found.' });
    return;
  }

  if (session.userId !== req.user!.userId) {
    res.status(403).json({ error: 'Access denied to this session.' });
    return;
  }

  const topic = store.topics.find((t) => t.topicId === session.topicId);
  const userMessage = store.addMessage(sessionId, 'learner', contentText.trim());
  const aiResult = await generateDialogueAndFeedback(
    contentText.trim(),
    topic?.title || 'General Conversation',
    session.languageCode
  );
  const aiMessage = store.addMessage(sessionId, 'ai', aiResult.aiReply);

  const savedFeedback = aiResult.feedback.map((item) =>
    store.addFeedback({ ...item, messageId: userMessage.messageId })
  );

  res.status(200).json({
    userMessage,
    aiMessage,
    feedback: savedFeedback,
    provider: aiResult.provider,
  });
});

apiRouter.get('/sessions/:id', authenticateJWT, (req: AuthRequest, res: Response) => {
  const sessionId = Number(req.params.id);
  const session = store.sessions.find((s) => s.sessionId === sessionId);

  if (!session) {
    res.status(404).json({ error: 'Session not found.' });
    return;
  }

  if (session.userId !== req.user!.userId && req.user!.role !== 'admin') {
    res.status(403).json({ error: 'Access denied to this session.' });
    return;
  }

  const messages = store.messages.filter((m) => m.sessionId === sessionId);
  res.status(200).json({ session, messages });
});