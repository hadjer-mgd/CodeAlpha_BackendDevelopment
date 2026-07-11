const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const InventoryItem = sequelize.define('InventoryItem', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
  },
  unit: {
    type: DataTypes.STRING, // kg, L, unité, etc.
    defaultValue: 'unité',
  },
  quantityInStock: {
    type: DataTypes.FLOAT,
    defaultValue: 0,
  },
  alertThreshold: {
    type: DataTypes.FLOAT,
    defaultValue: 5,
  },
  costPerUnit: {
    type: DataTypes.FLOAT,
    defaultValue: 0,
  },
}, {
  timestamps: true,
});

module.exports = InventoryItem;
