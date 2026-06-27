const request = require('supertest');
const app = require('../../src/app');
const { setupTestDb, teardownTestDb } = require('../testUtils');
const { Role } = require('../../src/models');

async function registerAndLogin(name, email, password) {
  await request(app).post('/api/auth/register').send({ name, email, password });
  const res = await request(app).post('/api/auth/login').send({ email, password });
  return res.body.accessToken;
}

async function promoteToRole(email, roleName) {
  // Directly manipulate DB via models to simulate admin role assignment for test setup speed.
  const { User } = require('../../src/models');
  const user = await User.findOne({ where: { email } });
  const role = await Role.findOne({ where: { name: roleName } });
  await user.addRole(role);
}

describe('RBAC across Grants and Applications API', () => {
  let grantorAToken;
  let grantorBToken;
  let granteeToken;
  let adminToken;
  let grantId;

  beforeAll(async () => {
    await setupTestDb();

    grantorAToken = await registerAndLogin('Grantor A', 'grantorA@example.com', 'Pass1234!');
    await promoteToRole('grantorA@example.com', 'GRANTOR');
    grantorAToken = await registerAndLogin('Grantor A', 'grantorA@example.com', 'Pass1234!'); // refresh token with new role

    grantorBToken = await registerAndLogin('Grantor B', 'grantorB@example.com', 'Pass1234!');
    await promoteToRole('grantorB@example.com', 'GRANTOR');
    grantorBToken = await registerAndLogin('Grantor B', 'grantorB@example.com', 'Pass1234!');

    granteeToken = await registerAndLogin('Grantee C', 'granteeC@example.com', 'Pass1234!');

    adminToken = await registerAndLogin('Admin D', 'adminD@example.com', 'Pass1234!');
    await promoteToRole('adminD@example.com', 'ADMIN');
    adminToken = await registerAndLogin('Admin D', 'adminD@example.com', 'Pass1234!');
  });

  afterAll(async () => {
    await teardownTestDb();
  });

  it('rejects unauthenticated requests to protected routes with 401', async () => {
    const res = await request(app).post('/api/grants').send({
      title: 'No Auth Grant',
      description: 'desc',
      amount: 1000,
    });
    expect(res.status).toBe(401);
  });

  it('rejects a GRANTEE attempting to create a grant with 403', async () => {
    const res = await request(app)
      .post('/api/grants')
      .set('Authorization', `Bearer ${granteeToken}`)
      .send({ title: 'Blocked Grant', description: 'desc', amount: 500 });
    expect(res.status).toBe(403);
  });

  it('allows a GRANTOR to create a grant', async () => {
    const res = await request(app)
      .post('/api/grants')
      .set('Authorization', `Bearer ${grantorAToken}`)
      .send({ title: 'Research Fund', description: 'For research', amount: 5000 });

    expect(res.status).toBe(201);
    expect(res.body.title).toBe('Research Fund');
    grantId = res.body.id;
  });

  it('allows any authenticated role to list grants', async () => {
    const res = await request(app).get('/api/grants').set('Authorization', `Bearer ${granteeToken}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it('allows the owning GRANTOR to update their grant', async () => {
    const res = await request(app)
      .put(`/api/grants/${grantId}`)
      .set('Authorization', `Bearer ${grantorAToken}`)
      .send({ title: 'Research Fund Updated' });
    expect(res.status).toBe(200);
    expect(res.body.title).toBe('Research Fund Updated');
  });

  it('rejects a different GRANTOR updating someone else\'s grant with 403', async () => {
    const res = await request(app)
      .put(`/api/grants/${grantId}`)
      .set('Authorization', `Bearer ${grantorBToken}`)
      .send({ title: 'Hijacked' });
    expect(res.status).toBe(403);
  });

  it('allows a GRANTEE to apply to a grant', async () => {
    const res = await request(app)
      .post(`/api/grants/${grantId}/apply`)
      .set('Authorization', `Bearer ${granteeToken}`)
      .send({ proposal: 'My proposal for funding.' });
    expect(res.status).toBe(201);
    expect(res.body.status).toBe('submitted');
  });

  it('allows the owning GRANTOR to view applications for their grant', async () => {
    const res = await request(app)
      .get(`/api/grants/${grantId}/applications`)
      .set('Authorization', `Bearer ${grantorAToken}`);
    expect(res.status).toBe(200);
    expect(res.body.length).toBeGreaterThan(0);
  });

  it('rejects a non-owning GRANTOR from viewing applications with 403', async () => {
    const res = await request(app)
      .get(`/api/grants/${grantId}/applications`)
      .set('Authorization', `Bearer ${grantorBToken}`);
    expect(res.status).toBe(403);
  });

  it('allows an ADMIN to delete a grant they do not own', async () => {
    const createRes = await request(app)
      .post('/api/grants')
      .set('Authorization', `Bearer ${grantorAToken}`)
      .send({ title: 'Temp Grant', description: 'temp', amount: 100 });

    const res = await request(app)
      .delete(`/api/grants/${createRes.body.id}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(204);
  });

  it('allows ADMIN to assign a role to a user via /api/users/:id/roles', async () => {
    const { User } = require('../../src/models');
    const grantee = await User.findOne({ where: { email: 'granteeC@example.com' } });

    const res = await request(app)
      .post(`/api/users/${grantee.id}/roles`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ roleName: 'GRANTOR' });

    expect(res.status).toBe(200);
    expect(res.body.roles).toContain('GRANTOR');
  });

  it('rejects a non-ADMIN from assigning roles with 403', async () => {
    const { User } = require('../../src/models');
    const grantee = await User.findOne({ where: { email: 'granteeC@example.com' } });

    const res = await request(app)
      .post(`/api/users/${grantee.id}/roles`)
      .set('Authorization', `Bearer ${granteeToken}`)
      .send({ roleName: 'ADMIN' });

    expect(res.status).toBe(403);
  });
});
