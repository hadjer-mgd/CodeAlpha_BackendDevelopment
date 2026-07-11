const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Order = sequelize.define('Order', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  orderNumber: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
  },
  customerName: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  orderType: {
    type: DataTypes.ENUM('sur_place', 'a_emporter', 'livraison'),
    defaultValue: 'sur_place',
  },
  status: {
    type: DataTypes.ENUM(
      'en_attente',
      'confirmée',
      'en_préparation',
      'prête',
      'servie',
      'annulée'
    ),
    defaultValue: 'en_attente',
  },
  totalAmount: {
    type: DataTypes.FLOAT,
    defaultValue: 0,
  },
  paymentStatus: {
    type: DataTypes.ENUM('non_payé', 'payé'),
    defaultValue: 'non_payé',
  },
  notes: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
}, {
  timestamps: true,
});

module.exports = Order;
