const authorize = require('../../src/middleware/authorize');

function mockRes() {
  return {
    statusCode: null,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
  };
}

describe('authorize middleware (RBAC)', () => {
  it('calls next() when user has an allowed role', () => {
    const req = { user: { userId: 'u1', roles: ['GRANTOR'] } };
    const res = mockRes();
    const next = jest.fn();

    authorize('GRANTOR', 'ADMIN')(req, res, next);

    expect(next).toHaveBeenCalled();
    expect(res.statusCode).toBeNull();
  });

  it('returns 403 when user lacks the required role', () => {
    const req = { user: { userId: 'u1', roles: ['GRANTEE'] } };
    const res = mockRes();
    const next = jest.fn();

    authorize('GRANTOR')(req, res, next);

    expect(next).not.toHaveBeenCalled();
    expect(res.statusCode).toBe(403);
    expect(res.body.error).toMatch(/Forbidden/);
  });

  it('returns 401 when there is no req.user', () => {
    const req = {};
    const res = mockRes();
    const next = jest.fn();

    authorize('ADMIN')(req, res, next);

    expect(next).not.toHaveBeenCalled();
    expect(res.statusCode).toBe(401);
  });

  it('allows access when user has at least one of multiple allowed roles', () => {
    const req = { user: { userId: 'u1', roles: ['ADMIN'] } };
    const res = mockRes();
    const next = jest.fn();

    authorize('GRANTEE', 'GRANTOR', 'ADMIN')(req, res, next);

    expect(next).toHaveBeenCalled();
  });
});
