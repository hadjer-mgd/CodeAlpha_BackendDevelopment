const { InventoryItem } = require('../models');
const { Op } = require('sequelize');

// GET /api/inventory (admin)
exports.getInventory = async (req, res) => {
  try {
    const { lowStock } = req.query;
    let items = await InventoryItem.findAll({ order: [['name', 'ASC']] });
    if (lowStock === 'true') {
      items = items.filter((i) => i.quantityInStock <= i.alertThreshold);
    }
    res.json(items);
  } catch (err) {
    res.status(500).json({ message: 'Erreur serveur.', error: err.message });
  }
};

// GET /api/inventory/alerts (admin) - articles en stock faible
exports.getStockAlerts = async (req, res) => {
  try {
    const items = await InventoryItem.findAll();
    const alerts = items.filter((i) => i.quantityInStock <= i.alertThreshold);
    res.json(alerts);
  } catch (err) {
    res.status(500).json({ message: 'Erreur serveur.', error: err.message });
  }
};

// POST /api/inventory (admin)
exports.createInventoryItem = async (req, res) => {
  try {
    const { name, unit, quantityInStock, alertThreshold, costPerUnit } = req.body;
    if (!name) return res.status(400).json({ message: 'Le nom est requis.' });
    const item = await InventoryItem.create({ name, unit, quantityInStock, alertThreshold, costPerUnit });
    res.status(201).json(item);
  } catch (err) {
    res.status(500).json({ message: 'Erreur serveur.', error: err.message });
  }
};

// PUT /api/inventory/:id (admin) - mise à jour manuelle (ex: réapprovisionnement)
exports.updateInventoryItem = async (req, res) => {
  try {
    const item = await InventoryItem.findByPk(req.params.id);
    if (!item) return res.status(404).json({ message: 'Article introuvable.' });
    const { name, unit, quantityInStock, alertThreshold, costPerUnit } = req.body;
    await item.update({ name, unit, quantityInStock, alertThreshold, costPerUnit });
    res.json(item);
  } catch (err) {
    res.status(500).json({ message: 'Erreur serveur.', error: err.message });
  }
};

// PATCH /api/inventory/:id/restock (admin) - ajouter une quantité au stock
exports.restockItem = async (req, res) => {
  try {
    const item = await InventoryItem.findByPk(req.params.id);
    if (!item) return res.status(404).json({ message: 'Article introuvable.' });
    const { quantity } = req.body;
    if (quantity === undefined || quantity <= 0) {
      return res.status(400).json({ message: 'Quantité invalide.' });
    }
    item.quantityInStock += Number(quantity);
    await item.save();
    res.json(item);
  } catch (err) {
    res.status(500).json({ message: 'Erreur serveur.', error: err.message });
  }
};

// DELETE /api/inventory/:id (admin)
exports.deleteInventoryItem = async (req, res) => {
  try {
    const item = await InventoryItem.findByPk(req.params.id);
    if (!item) return res.status(404).json({ message: 'Article introuvable.' });
    await item.destroy();
    res.json({ message: 'Article supprimé avec succès.' });
  } catch (err) {
    res.status(500).json({ message: 'Erreur serveur.', error: err.message });
  }
};
