const { DataTypes, Model } = require('sequelize');
const sequelize = require('../config/database');

class UserRole extends Model {}

UserRole.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.UUID,
      field: 'user_id',
      allowNull: false,
    },
    roleId: {
      type: DataTypes.UUID,
      field: 'role_id',
      allowNull: false,
    },
  },
  {
    sequelize,
    modelName: 'UserRole',
    tableName: 'user_roles',
    underscored: true,
    timestamps: true,
    indexes: [{ unique: true, fields: ['user_id', 'role_id'] }],
  }
);

module.exports = UserRole;
