const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

// Table de liaison : combien de chaque ingrédient (InventoryItem)
// est consommé pour produire un MenuItem donné.
const RecipeIngredient = sequelize.define('RecipeIngredient', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  quantityUsed: {
    type: DataTypes.FLOAT,
    allowNull: false,
    defaultValue: 1,
  },
}, {
  timestamps: false,
});

module.exports = RecipeIngredient;
