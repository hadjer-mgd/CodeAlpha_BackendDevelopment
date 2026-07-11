const { MenuItem, InventoryItem, RecipeIngredient } = require('../models');

// GET /api/menu (public - liste du menu, filtrable par catégorie/disponibilité)
exports.getMenu = async (req, res) => {
  try {
    const { category, onlyAvailable } = req.query;
    const where = {};
    if (category) where.category = category;
    if (onlyAvailable === 'true') where.isAvailable = true;

    const items = await MenuItem.findAll({
      where,
      include: [{ model: InventoryItem, as: 'ingredients', through: { attributes: ['quantityUsed'] } }],
      order: [['category', 'ASC'], ['name', 'ASC']],
    });
    res.json(items);
  } catch (err) {
    res.status(500).json({ message: 'Erreur serveur.', error: err.message });
  }
};

// GET /api/menu/:id
exports.getMenuItem = async (req, res) => {
  try {
    const item = await MenuItem.findByPk(req.params.id, {
      include: [{ model: InventoryItem, as: 'ingredients', through: { attributes: ['quantityUsed'] } }],
    });
    if (!item) return res.status(404).json({ message: 'Plat introuvable.' });
    res.json(item);
  } catch (err) {
    res.status(500).json({ message: 'Erreur serveur.', error: err.message });
  }
};

// POST /api/menu (admin)
exports.createMenuItem = async (req, res) => {
  try {
    const { name, description, category, price, imageUrl, prepTimeMinutes, ingredients } = req.body;
    if (!name || price === undefined) {
      return res.status(400).json({ message: 'Nom et prix requis.' });
    }
    const item = await MenuItem.create({ name, description, category, price, imageUrl, prepTimeMinutes });

    // ingredients: [{ inventoryItemId, quantityUsed }]
    if (Array.isArray(ingredients) && ingredients.length > 0) {
      for (const ing of ingredients) {
        await RecipeIngredient.create({
          menuItemId: item.id,
          inventoryItemId: ing.inventoryItemId,
          quantityUsed: ing.quantityUsed,
        });
      }
    }

    const fullItem = await MenuItem.findByPk(item.id, {
      include: [{ model: InventoryItem, as: 'ingredients', through: { attributes: ['quantityUsed'] } }],
    });
    res.status(201).json(fullItem);
  } catch (err) {
    res.status(500).json({ message: 'Erreur serveur.', error: err.message });
  }
};

// PUT /api/menu/:id (admin)
exports.updateMenuItem = async (req, res) => {
  try {
    const item = await MenuItem.findByPk(req.params.id);
    if (!item) return res.status(404).json({ message: 'Plat introuvable.' });

    const { name, description, category, price, imageUrl, isAvailable, prepTimeMinutes, ingredients } = req.body;
    await item.update({ name, description, category, price, imageUrl, isAvailable, prepTimeMinutes });

    if (Array.isArray(ingredients)) {
      await RecipeIngredient.destroy({ where: { menuItemId: item.id } });
      for (const ing of ingredients) {
        await RecipeIngredient.create({
          menuItemId: item.id,
          inventoryItemId: ing.inventoryItemId,
          quantityUsed: ing.quantityUsed,
        });
      }
    }

    const fullItem = await MenuItem.findByPk(item.id, {
      include: [{ model: InventoryItem, as: 'ingredients', through: { attributes: ['quantityUsed'] } }],
    });
    res.json(fullItem);
  } catch (err) {
    res.status(500).json({ message: 'Erreur serveur.', error: err.message });
  }
};

// DELETE /api/menu/:id (admin)
exports.deleteMenuItem = async (req, res) => {
  try {
    const item = await MenuItem.findByPk(req.params.id);
    if (!item) return res.status(404).json({ message: 'Plat introuvable.' });
    await item.destroy();
    res.json({ message: 'Plat supprimé avec succès.' });
  } catch (err) {
    res.status(500).json({ message: 'Erreur serveur.', error: err.message });
  }
};
