const { verifyToken } = require('../utils/jwt');

/**
 * authenticate: verifies the Authorization: Bearer <token> header.
 * On success attaches req.user = { userId, roles } and calls next().
 * On failure responds 401.
 */
function authenticate(req, res, next) {
  const header = req.headers.authorization;

  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized: missing or malformed token' });
  }

  const token = header.split(' ')[1];

  try {
    const decoded = verifyToken(token);
    req.user = { userId: decoded.userId, roles: decoded.roles || [] };
    return next();
  } catch (err) {
    return res.status(401).json({ error: 'Unauthorized: invalid or expired token' });
  }
}

module.exports = authenticate;
