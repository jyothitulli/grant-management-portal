/**
 * authorize: returns a middleware that checks whether req.user.roles
 * intersects with the allowed roles passed in. Must run AFTER authenticate.
 *
 * Usage: router.post('/grants', authenticate, authorize('GRANTOR'), controller.create)
 */
function authorize(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user || !Array.isArray(req.user.roles)) {
      return res.status(401).json({ error: 'Unauthorized: no user context' });
    }

    const hasRole = req.user.roles.some((role) => allowedRoles.includes(role));

    if (!hasRole) {
      return res.status(403).json({
        error: `Forbidden: requires one of [${allowedRoles.join(', ')}]`,
      });
    }

    return next();
  };
}

module.exports = authorize;
