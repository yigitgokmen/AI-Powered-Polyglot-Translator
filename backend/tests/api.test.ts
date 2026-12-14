import request from 'supertest';
import { app } from '../src/app';
import { store } from '../src/repositories/store';
import { hashPassword } from '../src/services/authService';

beforeEach(() => {
  store.reset();
});

describe('Health & Fallback', () => {
  it('returns 200 on GET /api/v1/health', async () => {
    const res = await request(app).get('/api/v1/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });

  it('returns 404 for unknown routes', async () => {
    const res = await request(app).get('/api/v1/unknown-route');
    expect(res.status).toBe(404);
  });
});

describe('Auth Endpoints', () => {
  it('registers a user, prevents duplicates (409), and logs in', async () => {
    const reg = await request(app).post('/api/v1/auth/register').send({
      username: 'yasin',
      email: 'yasin@example.com',
      password: 'password123',
    });
    expect(reg.status).toBe(201);
    expect(reg.body.token).toBeDefined();

    const dup = await request(app).post('/api/v1/auth/register').send({
      username: 'yasin',
      email: 'yasin@example.com',
      password: 'password123',
    });
    expect(dup.status).toBe(409);

    const login = await request(app).post('/api/v1/auth/login').send({
      email: 'yasin@example.com',
      password: 'password123',
    });
    expect(login.status).toBe(200);
    expect(login.body.token).toBeDefined();

    const badLogin = await request(app).post('/api/v1/auth/login').send({
      email: 'yasin@example.com',
      password: 'wrongpassword',
    });
    expect(badLogin.status).toBe(401);
  });

  it('returns 400 on invalid registration payload', async () => {
    const res = await request(app).post('/api/v1/auth/register').send({
      email: 'short@example.com',
      password: '123',
    });
    expect(res.status).toBe(400);
  });
});

describe('Translation Endpoint', () => {
  it('translates valid text and rejects invalid requests', async () => {
    const ok = await request(app).post('/api/v1/translate').send({
      text: 'Hello world',
      sourceLang: 'en',
      targetLang: 'tr',
    });
    expect(ok.status).toBe(200);
    expect(ok.body.translatedText).toContain('Hello world');

    const bad = await request(app).post('/api/v1/translate').send({
      text: '',
      sourceLang: 'en',
      targetLang: 'tr',
    });
    expect(bad.status).toBe(400);

    const badLang = await request(app).post('/api/v1/translate').send({
      text: 'Hello',
      sourceLang: 'en',
      targetLang: 'xx',
    });
    expect(badLang.status).toBe(400);
  });
});

describe('Topics & RBAC', () => {
  it('lists topics, ignores admin role on register, blocks learner (403), and allows admin CRUD', async () => {
    const list = await request(app).get('/api/v1/topics');
    expect(list.status).toBe(200);
    expect(list.body.topics.length).toBeGreaterThanOrEqual(2);

    const learner = await request(app).post('/api/v1/auth/register').send({
      username: 'learner1',
      email: 'learner@example.com',
      password: 'password123',
      role: 'admin',
    });
    expect(learner.status).toBe(201);
    expect(learner.body.user.role).toBe('learner');

    const forbidden = await request(app)
      .post('/api/v1/topics')
      .set('Authorization', `Bearer ${learner.body.token}`)
      .send({ title: 'Travel', description: 'Airport dialogue' });
    expect(forbidden.status).toBe(403);

    store.createUser({
      username: 'admin1',
      email: 'admin@example.com',
      passwordHash: hashPassword('password123'),
      role: 'admin',
      preferredLanguage: 'en',
    });

    const adminLogin = await request(app).post('/api/v1/auth/login').send({
      email: 'admin@example.com',
      password: 'password123',
    });
    expect(adminLogin.status).toBe(200);

    const created = await request(app)
      .post('/api/v1/topics')
      .set('Authorization', `Bearer ${adminLogin.body.token}`)
      .send({ title: 'Travel', description: 'Airport dialogue' });
    expect(created.status).toBe(201);

    const deleted = await request(app)
      .delete(`/api/v1/topics/${created.body.topic.topicId}`)
      .set('Authorization', `Bearer ${adminLogin.body.token}`);
    expect(deleted.status).toBe(204);
  });
});

describe('Conversation Sessions & Grammar Feedback', () => {
  it('creates a session, exchanges messages with feedback, and retrieves history', async () => {
    const unauth = await request(app).post('/api/v1/sessions').send({ topicId: 1 });
    expect(unauth.status).toBe(401);

    const reg = await request(app).post('/api/v1/auth/register').send({
      username: 'speaker',
      email: 'speaker@example.com',
      password: 'password123',
    });
    const token = reg.body.token;

    const sessionRes = await request(app)
      .post('/api/v1/sessions')
      .set('Authorization', `Bearer ${token}`)
      .send({ topicId: 1, languageCode: 'en' });
    expect(sessionRes.status).toBe(201);

    const sessionId = sessionRes.body.session.sessionId;
    const msgRes = await request(app)
      .post(`/api/v1/sessions/${sessionId}/messages`)
      .set('Authorization', `Bearer ${token}`)
      .send({ contentText: 'I goes to the cafe' });
    expect(msgRes.status).toBe(200);
    expect(msgRes.body.aiMessage.contentText).toBeDefined();
    expect(msgRes.body.feedback.length).toBeGreaterThan(0);

    const history = await request(app)
      .get(`/api/v1/sessions/${sessionId}`)
      .set('Authorization', `Bearer ${token}`);
    expect(history.status).toBe(200);
    expect(history.body.messages).toHaveLength(2);
  });
});

describe('Session Error Handling', () => {
  it('returns 404 when creating a session with an invalid topic ID', async () => {
    const reg = await request(app).post('/api/v1/auth/register').send({
      username: 'testuser',
      email: 'testuser@example.com',
      password: 'password123',
    });

    const res = await request(app)
      .post('/api/v1/sessions')
      .set('Authorization', `Bearer ${reg.body.token}`)
      .send({ topicId: 999999 });

    expect(res.status).toBe(404);
  });

  it('returns 400 when sending an empty message', async () => {
    const reg = await request(app).post('/api/v1/auth/register').send({
      username: 'speaker',
      email: 'speaker@example.com',
      password: 'password123',
    });

    const session = await request(app)
      .post('/api/v1/sessions')
      .set('Authorization', `Bearer ${reg.body.token}`)
      .send({ topicId: 1, languageCode: 'en' });

    const res = await request(app)
      .post(`/api/v1/sessions/${session.body.session.sessionId}/messages`)
      .set('Authorization', `Bearer ${reg.body.token}`)
      .send({ contentText: '   ' });

    expect(res.status).toBe(400);
  });

  it('returns 404 when sending a message to a non-existent session', async () => {
    const reg = await request(app).post('/api/v1/auth/register').send({
      username: 'speaker',
      email: 'speaker@example.com',
      password: 'password123',
    });

    const res = await request(app)
      .post('/api/v1/sessions/999999/messages')
      .set('Authorization', `Bearer ${reg.body.token}`)
      .send({ contentText: 'Hello' });

    expect(res.status).toBe(404);
  });

  it('prevents users from sending messages to another user session', async () => {
    const owner = await request(app).post('/api/v1/auth/register').send({
      username: 'owner',
      email: 'owner@example.com',
      password: 'password123',
    });

    const other = await request(app).post('/api/v1/auth/register').send({
      username: 'other',
      email: 'other@example.com',
      password: 'password123',
    });

    const session = await request(app)
      .post('/api/v1/sessions')
      .set('Authorization', `Bearer ${owner.body.token}`)
      .send({ topicId: 1, languageCode: 'en' });

    const res = await request(app)
      .post(`/api/v1/sessions/${session.body.session.sessionId}/messages`)
      .set('Authorization', `Bearer ${other.body.token}`)
      .send({ contentText: 'Hello' });

    expect(res.status).toBe(403);
  });

  it('prevents users from viewing another user session history', async () => {
    const owner = await request(app).post('/api/v1/auth/register').send({
      username: 'owner',
      email: 'owner@example.com',
      password: 'password123',
    });

    const other = await request(app).post('/api/v1/auth/register').send({
      username: 'other',
      email: 'other@example.com',
      password: 'password123',
    });

    const session = await request(app)
      .post('/api/v1/sessions')
      .set('Authorization', `Bearer ${owner.body.token}`)
      .send({ topicId: 1, languageCode: 'en' });

    const res = await request(app)
      .get(`/api/v1/sessions/${session.body.session.sessionId}`)
      .set('Authorization', `Bearer ${other.body.token}`);

    expect(res.status).toBe(403);
  });
});
