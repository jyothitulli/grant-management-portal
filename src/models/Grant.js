const { DataTypes, Model } = require('sequelize');
const sequelize = require('../config/database');

class Grant extends Model {}

Grant.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    title: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    amount: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
    },
    grantorId: {
      type: DataTypes.UUID,
      field: 'grantor_id',
      allowNull: false,
    },
  },
  {
    sequelize,
    modelName: 'Grant',
    tableName: 'grants',
    underscored: true,
    timestamps: true,
  }
);

module.exports = Grant;
