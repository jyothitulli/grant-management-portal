const { DataTypes, Model } = require('sequelize');
const sequelize = require('../config/database');

class Application extends Model {}

Application.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    grantId: {
      type: DataTypes.UUID,
      field: 'grant_id',
      allowNull: false,
    },
    granteeId: {
      type: DataTypes.UUID,
      field: 'grantee_id',
      allowNull: false,
    },
    proposal: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    status: {
      type: DataTypes.ENUM('submitted', 'under_review', 'approved', 'rejected'),
      allowNull: false,
      defaultValue: 'submitted',
    },
  },
  {
    sequelize,
    modelName: 'Application',
    tableName: 'applications',
    underscored: true,
    timestamps: true,
    indexes: [{ unique: true, fields: ['grant_id', 'grantee_id'] }],
  }
);

module.exports = Application;
