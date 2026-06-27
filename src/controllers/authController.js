const authService = require('../services/authService');

async function register(req, res, next) {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'name, email, and password are required' });
    }
    const user = await authService.register({ name, email, password });
    return res.status(201).json({ id: user.id, name: user.name, email: user.email });
  } catch (err) {
    return next(err);
  }
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'email and password are required' });
    }
    const { accessToken } = await authService.login({ email, password });
    return res.status(200).json({ accessToken });
  } catch (err) {
    return next(err);
  }
}

/**
 * Redirects the browser to the OAuth provider's consent screen.
 */
function redirectToProvider(req, res) {
  const params = new URLSearchParams({
    client_id: process.env.OAUTH_CLIENT_ID,
    redirect_uri: process.env.OAUTH_REDIRECT_URI,
    response_type: 'code',
    scope: 'openid email profile',
    access_type: 'offline',
  });
  return res.redirect(`${process.env.OAUTH_AUTH_URL}?${params.toString()}`);
}

/**
 * Handles the provider's redirect back with an authorization code.
 */
async function oauthCallback(req, res, next) {
  try {
    const { code } = req.query;
    if (!code) {
      return res.status(400).json({ error: 'Missing authorization code' });
    }
    const { accessToken } = await authService.handleOAuthCallback(code);
    return res.status(200).json({ accessToken });
  } catch (err) {
    return next(err);
  }
}

module.exports = { register, login, redirectToProvider, oauthCallback };
