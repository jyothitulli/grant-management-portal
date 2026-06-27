const request = require('supertest');
const app = require('../../src/app');
const { setupTestDb, teardownTestDb } = require('../testUtils');

describe('Auth API: /api/auth', () => {
  beforeAll(async () => {
    await setupTestDb();
  });

  afterAll(async () => {
    await teardownTestDb();
  });

  describe('POST /api/auth/register', () => {
    it('creates a new user and returns 201 without the password', async () => {
      const res = await request(app).post('/api/auth/register').send({
        name: 'Alice Grantee',
        email: 'alice@example.com',
        password: 'SuperSecret1!',
      });

      expect(res.status).toBe(201);
      expect(res.body.email).toBe('alice@example.com');
      expect(res.body.passwordHash).toBeUndefined();
      expect(res.body.password).toBeUndefined();
    });

    it('rejects duplicate email registration with 409', async () => {
      await request(app).post('/api/auth/register').send({
        name: 'Bob Dup',
        email: 'bob@example.com',
        password: 'SuperSecret1!',
      });

      const res = await request(app).post('/api/auth/register').send({
        name: 'Bob Dup Again',
        email: 'bob@example.com',
        password: 'AnotherPass1!',
      });

      expect(res.status).toBe(409);
    });

    it('returns 400 when required fields are missing', async () => {
      const res = await request(app).post('/api/auth/register').send({ email: 'nopass@example.com' });
      expect(res.status).toBe(400);
    });
  });

  describe('POST /api/auth/login', () => {
    it('logs in with correct credentials and returns an accessToken', async () => {
      await request(app).post('/api/auth/register').send({
        name: 'Carol Login',
        email: 'carol@example.com',
        password: 'CorrectPass1!',
      });

      const res = await request(app).post('/api/auth/login').send({
        email: 'carol@example.com',
        password: 'CorrectPass1!',
      });

      expect(res.status).toBe(200);
      expect(typeof res.body.accessToken).toBe('string');
    });

    it('rejects an invalid password with 401', async () => {
      const res = await request(app).post('/api/auth/login').send({
        email: 'carol@example.com',
        password: 'WrongPassword',
      });
      expect(res.status).toBe(401);
    });

    it('rejects a non-existent email with 401', async () => {
      const res = await request(app).post('/api/auth/login').send({
        email: 'ghost@example.com',
        password: 'Whatever1!',
      });
      expect(res.status).toBe(401);
    });
  });
});
