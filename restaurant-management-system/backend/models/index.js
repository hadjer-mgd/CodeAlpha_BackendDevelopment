const sequelize = require('../config/database');

const Admin = require('./Admin');
const MenuItem = require('./MenuItem');
const InventoryItem = require('./InventoryItem');
const RecipeIngredient = require('./RecipeIngredient');
const Table = require('./Table');
const Reservation = require('./Reservation');
const Order = require('./Order');
const OrderItem = require('./OrderItem');


// Recette : MenuItem <-> InventoryItem (many-to-many avec quantité)
MenuItem.belongsToMany(InventoryItem, {
  through: RecipeIngredient,
  as: 'ingredients',
  foreignKey: 'menuItemId',
});
InventoryItem.belongsToMany(MenuItem, {
  through: RecipeIngredient,
  as: 'usedInMenuItems',
  foreignKey: 'inventoryItemId',
});
RecipeIngredient.belongsTo(MenuItem, { foreignKey: 'menuItemId' });
RecipeIngredient.belongsTo(InventoryItem, { foreignKey: 'inventoryItemId' });

// Order <-> OrderItem (one-to-many)
Order.hasMany(OrderItem, { as: 'items', foreignKey: 'orderId', onDelete: 'CASCADE' });
OrderItem.belongsTo(Order, { foreignKey: 'orderId' });

// OrderItem -> MenuItem
OrderItem.belongsTo(MenuItem, { foreignKey: 'menuItemId' });
MenuItem.hasMany(OrderItem, { foreignKey: 'menuItemId' });

// Order -> Table (une commande sur place est liée à une table)
Order.belongsTo(Table, { as: 'table', foreignKey: 'tableId', allowNull: true });
Table.hasMany(Order, { foreignKey: 'tableId' });

// Reservation -> Table
Reservation.belongsTo(Table, { as: 'table', foreignKey: 'tableId' });
Table.hasMany(Reservation, { foreignKey: 'tableId' });

module.exports = {
  sequelize,
  Admin,
  MenuItem,
  InventoryItem,
  RecipeIngredient,
  Table,
  Reservation,
  Order,
  OrderItem,
};
