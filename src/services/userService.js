const { User, Role } = require('../models');

async function assignRole(userId, roleName) {
  const user = await User.findByPk(userId);
  if (!user) {
    const err = new Error('User not found');
    err.status = 404;
    throw err;
  }

  const role = await Role.findOne({ where: { name: roleName } });
  if (!role) {
    const err = new Error(`Role '${roleName}' does not exist`);
    err.status = 400;
    throw err;
  }

  const existingRoles = await user.getRoles({ where: { id: role.id } });
  if (existingRoles.length === 0) {
    await user.addRole(role);
  }

  const allRoles = await user.getRoles();
  return { user, roles: allRoles.map((r) => r.name) };
}

module.exports = { assignRole };
