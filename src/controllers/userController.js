const userService = require('../services/userService');

async function assignRole(req, res, next) {
  try {
    const { roleName } = req.body;
    if (!roleName) {
      return res.status(400).json({ error: 'roleName is required' });
    }
    const result = await userService.assignRole(req.params.userId, roleName);
    return res.status(200).json({
      message: 'Role assigned successfully',
      userId: result.user.id,
      roles: result.roles,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = { assignRole };
