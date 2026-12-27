
import request from 'supertest';
import { app } from '../src/app';
import { store } from '../src/repositories/store';
import { hashPassword } from '../src/services/authService';

beforeEach(() => {
  store.reset();
});

describe('Integration: Authentication and Store', () => {
  it('stores a registered user and allows that user to log in', async () => {
    const registration = await request(app)
      .post('/api/v1/auth/register')
      .send({
        username: 'integration-user',
        email: 'integration@example.com',
        password: 'password123',
      });

    expect(registration.status).toBe(201);
    expect(registration.body.token).toBeDefined();

    const storedUser = store.findUserByEmail('integration@example.com');
    expect(storedUser).toBeDefined();
    expect(storedUser?.username).toBe('integration-user');
    expect(storedUser?.passwordHash).not.toBe('password123');

    const login = await request(app)
      .post('/api/v1/auth/login')
      .send({
        email: 'INTEGRATION@example.com',
        password: 'password123',
      });

    expect(login.status).toBe(200);
    expect(login.body.token).toBeDefined();
    expect(login.body.user.email).toBe('integration@example.com');
  });
});

describe('Integration: Session, Messages and Feedback', () => {
  it('persists a session, learner/AI messages and grammar feedback across API operations', async () => {
    const registration = await request(app)
      .post('/api/v1/auth/register')
      .send({
        username: 'session-user',
        email: 'session@example.com',
        password: 'password123',
      });

    expect(registration.status).toBe(201);
    const token = registration.body.token as string;

    const sessionResponse = await request(app)
      .post('/api/v1/sessions')
      .set('Authorization', `Bearer ${token}`)
      .send({ topicId: 1, languageCode: 'en' });

    expect(sessionResponse.status).toBe(201);
    const sessionId = sessionResponse.body.session.sessionId as number;

    expect(store.sessions).toHaveLength(1);
    expect(store.sessions[0].sessionId).toBe(sessionId);
    expect(store.sessions[0].userId).toBe(registration.body.user.userId);

    const messageResponse = await request(app)
      .post(`/api/v1/sessions/${sessionId}/messages`)
      .set('Authorization', `Bearer ${token}`)
      .send({ contentText: 'I goes to the cafe' });

    expect(messageResponse.status).toBe(200);
    expect(messageResponse.body.userMessage.contentText).toBe('I goes to the cafe');
    expect(messageResponse.body.aiMessage.contentText).toBeDefined();
    expect(messageResponse.body.feedback).toHaveLength(1);
    expect(messageResponse.body.feedback[0].suggestedCorrection).toBe('I go to the cafe');

    expect(store.messages).toHaveLength(2);
    expect(store.messages.map((message) => message.senderType)).toEqual(['learner', 'ai']);
    expect(store.feedbacks).toHaveLength(1);
    expect(store.feedbacks[0].messageId).toBe(messageResponse.body.userMessage.messageId);

    const history = await request(app)
      .get(`/api/v1/sessions/${sessionId}`)
      .set('Authorization', `Bearer ${token}`);

    expect(history.status).toBe(200);
    expect(history.body.messages).toHaveLength(2);
    expect(history.body.session.sessionId).toBe(sessionId);
  });
});

describe('Integration: Translation Service', () => {
  it('returns a translation result through the API and service fallback', async () => {
    const response = await request(app)
      .post('/api/v1/translate')
      .send({
        text: 'Hello world',
        sourceLang: 'en',
        targetLang: 'tr',
      });

    expect(response.status).toBe(200);
    expect(response.body.translatedText).toBe('[TR] Hello world');
    expect(response.body.sourceLang).toBe('en');
    expect(response.body.targetLang).toBe('tr');
    expect(response.body.provider).toBe('fallback');
  });
});

describe('Integration: Admin Authorization and Session History', () => {
  it('allows an admin to view another user session history', async () => {
    const learnerRegistration = await request(app)
      .post('/api/v1/auth/register')
      .send({
        username: 'history-owner',
        email: 'owner@example.com',
        password: 'password123',
      });

    expect(learnerRegistration.status).toBe(201);

    const learnerToken = learnerRegistration.body.token as string;

    const sessionResponse = await request(app)
      .post('/api/v1/sessions')
      .set('Authorization', `Bearer ${learnerToken}`)
      .send({ topicId: 1, languageCode: 'en' });

    expect(sessionResponse.status).toBe(201);

    const sessionId = sessionResponse.body.session.sessionId as number;

    store.createUser({
      username: 'integration-admin',
      email: 'admin@example.com',
      passwordHash: hashPassword('adminpassword123'),
      role: 'admin',
      preferredLanguage: 'en',
    });

    const adminLogin = await request(app)
      .post('/api/v1/auth/login')
      .send({
        email: 'admin@example.com',
        password: 'adminpassword123',
      });

    expect(adminLogin.status).toBe(200);

    const adminToken = adminLogin.body.token as string;

    const adminHistory = await request(app)
      .get(`/api/v1/sessions/${sessionId}`)
      .set('Authorization', `Bearer ${adminToken}`);

    expect(adminHistory.status).toBe(200);
    expect(adminHistory.body.session.sessionId).toBe(sessionId);
    expect(adminHistory.body.session.userId).toBe(
      learnerRegistration.body.user.userId
    );
    expect(adminHistory.body.messages).toEqual([]);
  });
});
