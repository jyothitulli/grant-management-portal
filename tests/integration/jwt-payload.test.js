const request = require('supertest');
const jwt = require('jsonwebtoken');
const app = require('../../src/app');
const { setupTestDb, teardownTestDb } = require('../testUtils');

describe('JWT payload schema', () => {
  beforeAll(async () => {
    await setupTestDb();
  });

  afterAll(async () => {
    await teardownTestDb();
  });

  it('contains userId, roles, iat, and exp', async () => {
    await request(app).post('/api/auth/register').send({
      name: 'Dana Payload',
      email: 'dana@example.com',
      password: 'PayloadPass1!',
    });

    const loginRes = await request(app).post('/api/auth/login').send({
      email: 'dana@example.com',
      password: 'PayloadPass1!',
    });

    const decoded = jwt.decode(loginRes.body.accessToken);

    expect(decoded).toHaveProperty('userId');
    expect(decoded).toHaveProperty('roles');
    expect(Array.isArray(decoded.roles)).toBe(true);
    expect(decoded.roles).toContain('GRANTEE');
    expect(decoded).toHaveProperty('iat');
    expect(decoded).toHaveProperty('exp');
  });
});
