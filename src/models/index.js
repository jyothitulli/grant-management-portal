const sequelize = require('../config/database');
const User = require('./User');
const Role = require('./Role');
const UserRole = require('./UserRole');
const Grant = require('./Grant');
const Application = require('./Application');

// User <-> Role (many-to-many through UserRole)
User.belongsToMany(Role, { through: UserRole, foreignKey: 'userId', otherKey: 'roleId', as: 'roles' });
Role.belongsToMany(User, { through: UserRole, foreignKey: 'roleId', otherKey: 'userId', as: 'users' });

// User (grantor) -> Grants (one-to-many)
User.hasMany(Grant, { foreignKey: 'grantorId', as: 'grants' });
Grant.belongsTo(User, { foreignKey: 'grantorId', as: 'grantor' });

// Grant -> Applications (one-to-many)
Grant.hasMany(Application, { foreignKey: 'grantId', as: 'applications' });
Application.belongsTo(Grant, { foreignKey: 'grantId', as: 'grant' });

// User (grantee) -> Applications (one-to-many)
User.hasMany(Application, { foreignKey: 'granteeId', as: 'applications' });
Application.belongsTo(User, { foreignKey: 'granteeId', as: 'grantee' });

module.exports = {
  sequelize,
  User,
  Role,
  UserRole,
  Grant,
  Application,
};
