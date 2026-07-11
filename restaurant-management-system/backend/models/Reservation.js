const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Reservation = sequelize.define('Reservation', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  customerName: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  customerPhone: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  customerEmail: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  partySize: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: { min: 1 },
  },
  reservationDate: {
    type: DataTypes.DATEONLY,
    allowNull: false,
  },
  reservationTime: {
    type: DataTypes.STRING, // format HH:mm
    allowNull: false,
  },
  durationMinutes: {
    type: DataTypes.INTEGER,
    defaultValue: 90,
  },
  status: {
    type: DataTypes.ENUM('confirmée', 'en_attente', 'annulée', 'terminée'),
    defaultValue: 'confirmée',
  },
  notes: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
}, {
  timestamps: true,
});

module.exports = Reservation;
