const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Table = sequelize.define('Table', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  number: {
    type: DataTypes.INTEGER,
    allowNull: false,
    unique: true,
  },
  capacity: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 2,
  },
  location: {
    type: DataTypes.ENUM('intérieur', 'terrasse', 'étage', 'salon privé'),
    defaultValue: 'intérieur',
  },
  status: {
    type: DataTypes.ENUM('libre', 'occupée', 'réservée', 'hors_service'),
    defaultValue: 'libre',
  },
}, {
  timestamps: true,
});

module.exports = Table;
