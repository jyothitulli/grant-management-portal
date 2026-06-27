const { User, Role } = require('../models');
const { hashPassword, comparePassword } = require('../utils/password');
const { signToken } = require('../utils/jwt');
const axios = require('axios');

/**
 * Fetches the role names attached to a user instance.
 */
async function getRoleNames(user) {
  const roles = await user.getRoles();
  return roles.map((r) => r.name);
}

async function register({ name, email, password }) {
  const existing = await User.findOne({ where: { email } });
  if (existing) {
    const err = new Error('A user with this email already exists');
    err.status = 409;
    throw err;
  }

  const passwordHash = await hashPassword(password);
  const user = await User.create({ name, email, passwordHash });

  // Default new local-registration users to GRANTEE
  const granteeRole = await Role.findOne({ where: { name: 'GRANTEE' } });
  if (granteeRole) {
    await user.addRole(granteeRole);
  }

  return user;
}

async function login({ email, password }) {
  const user = await User.findOne({ where: { email } });
  if (!user) {
    const err = new Error('Invalid email or password');
    err.status = 401;
    throw err;
  }

  const valid = await comparePassword(password, user.passwordHash);
  if (!valid) {
    const err = new Error('Invalid email or password');
    err.status = 401;
    throw err;
  }

  const roleNames = await getRoleNames(user);
  const accessToken = signToken(user, roleNames);
  return { accessToken, user };
}

/**
 * Handles the OAuth2 authorization code exchange + profile fetch + JIT
 * user provisioning. Provider-specific URLs are read from env so this
 * generically supports Google or any OAuth2-compatible provider.
 */
async function handleOAuthCallback(code) {
  const tokenResponse = await axios.post(
    process.env.OAUTH_TOKEN_URL,
    {
      code,
      client_id: process.env.OAUTH_CLIENT_ID,
      client_secret: process.env.OAUTH_CLIENT_SECRET,
      redirect_uri: process.env.OAUTH_REDIRECT_URI,
      grant_type: 'authorization_code',
    },
    { headers: { 'Content-Type': 'application/json' } }
  );

  const { access_token: providerAccessToken } = tokenResponse.data;

  const profileResponse = await axios.get(process.env.OAUTH_USERINFO_URL, {
    headers: { Authorization: `Bearer ${providerAccessToken}` },
  });

  const { email, name, sub: oauthId } = profileResponse.data;

  let user = await User.findOne({ where: { email } });

  if (!user) {
    user = await User.create({
      name: name || email,
      email,
      oauthProvider: process.env.OAUTH_PROVIDER || 'google',
      oauthId,
    });
    const granteeRole = await Role.findOne({ where: { name: 'GRANTEE' } });
    if (granteeRole) {
      await user.addRole(granteeRole);
    }
  }

  const roleNames = await getRoleNames(user);
  const accessToken = signToken(user, roleNames);
  return { accessToken, user };
}

module.exports = { register, login, handleOAuthCallback, getRoleNames };
