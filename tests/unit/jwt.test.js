process.env.JWT_SECRET = 'test_secret_key';
process.env.JWT_EXPIRES_IN = '1h';

const { signToken, verifyToken } = require('../../src/utils/jwt');

describe('jwt utility', () => {
  it('signs a token containing userId and roles', () => {
    const token = signToken({ id: 'user-123' }, ['GRANTEE']);
    const decoded = verifyToken(token);

    expect(decoded.userId).toBe('user-123');
    expect(decoded.roles).toEqual(['GRANTEE']);
    expect(decoded.iat).toBeDefined();
    expect(decoded.exp).toBeDefined();
  });

  it('throws when verifying a tampered token', () => {
    const token = signToken({ id: 'user-123' }, ['GRANTEE']);
    const tampered = token.slice(0, -2) + 'xx';
    expect(() => verifyToken(tampered)).toThrow();
  });

  it('supports multiple roles in the payload', () => {
    const token = signToken({ id: 'user-456' }, ['ADMIN', 'GRANTOR']);
    const decoded = verifyToken(token);
    expect(decoded.roles).toContain('ADMIN');
    expect(decoded.roles).toContain('GRANTOR');
  });
});
