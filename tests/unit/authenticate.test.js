process.env.JWT_SECRET = 'test_secret_key';

const authenticate = require('../../src/middleware/authenticate');
const { signToken } = require('../../src/utils/jwt');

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

describe('authenticate middleware', () => {
  it('returns 401 when no Authorization header is present', () => {
    const req = { headers: {} };
    const res = mockRes();
    const next = jest.fn();

    authenticate(req, res, next);

    expect(res.statusCode).toBe(401);
    expect(next).not.toHaveBeenCalled();
  });

  it('returns 401 for a malformed Authorization header', () => {
    const req = { headers: { authorization: 'NotBearer abc' } };
    const res = mockRes();
    const next = jest.fn();

    authenticate(req, res, next);

    expect(res.statusCode).toBe(401);
  });

  it('attaches req.user and calls next() for a valid token', () => {
    const token = signToken({ id: 'u1' }, ['ADMIN']);
    const req = { headers: { authorization: `Bearer ${token}` } };
    const res = mockRes();
    const next = jest.fn();

    authenticate(req, res, next);

    expect(next).toHaveBeenCalled();
    expect(req.user.userId).toBe('u1');
    expect(req.user.roles).toEqual(['ADMIN']);
  });

  it('returns 401 for an invalid/garbage token', () => {
    const req = { headers: { authorization: 'Bearer garbage.token.value' } };
    const res = mockRes();
    const next = jest.fn();

    authenticate(req, res, next);

    expect(res.statusCode).toBe(401);
    expect(next).not.toHaveBeenCalled();
  });
});
