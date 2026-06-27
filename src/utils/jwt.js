const jwt = require('jsonwebtoken');
require('dotenv').config();

const JWT_SECRET = process.env.JWT_SECRET;
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '1h';

/**
 * Signs a JWT containing the user's id and role names.
 * Payload shape: { userId, roles: [...], iat, exp }
 */
function signToken(user, roleNames) {
  return jwt.sign(
    {
      userId: user.id,
      roles: roleNames,
    },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );
}

function verifyToken(token) {
  return jwt.verify(token, JWT_SECRET);
}

module.exports = { signToken, verifyToken };
