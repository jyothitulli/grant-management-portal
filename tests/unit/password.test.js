const { hashPassword, comparePassword } = require('../../src/utils/password');

describe('password utility', () => {
  it('hashes a password to a different string', async () => {
    const hash = await hashPassword('mySecret123');
    expect(hash).not.toBe('mySecret123');
    expect(typeof hash).toBe('string');
  });

  it('correctly verifies a matching password', async () => {
    const hash = await hashPassword('mySecret123');
    const result = await comparePassword('mySecret123', hash);
    expect(result).toBe(true);
  });

  it('rejects a non-matching password', async () => {
    const hash = await hashPassword('mySecret123');
    const result = await comparePassword('wrongPassword', hash);
    expect(result).toBe(false);
  });

  it('returns false when hash is null (OAuth-only user)', async () => {
    const result = await comparePassword('anything', null);
    expect(result).toBe(false);
  });
});
