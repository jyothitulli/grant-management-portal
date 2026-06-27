const { DataTypes, Model } = require('sequelize');
const sequelize = require('../config/database');

class User extends Model {}

User.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
      validate: { isEmail: true },
    },
    passwordHash: {
      type: DataTypes.STRING,
      field: 'password_hash',
      allowNull: true, // null for pure OAuth users
    },
    oauthProvider: {
      type: DataTypes.STRING,
      field: 'oauth_provider',
      allowNull: true,
    },
    oauthId: {
      type: DataTypes.STRING,
      field: 'oauth_id',
      allowNull: true,
    },
  },
  {
    sequelize,
    modelName: 'User',
    tableName: 'users',
    underscored: true,
    timestamps: true,
  }
);

module.exports = User;
