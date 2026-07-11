const { Order, OrderItem, MenuItem, InventoryItem, RecipeIngredient, Table, sequelize } = require('../models');

function generateOrderNumber() {
  const ts = Date.now().toString().slice(-6);
  const rand = Math.floor(Math.random() * 900 + 100);
  return `CMD-${ts}${rand}`;
}

// GET /api/orders (admin - liste avec filtres)
exports.getOrders = async (req, res) => {
  try {
    const { status, orderType, date } = req.query;
    const where = {};
    if (status) where.status = status;
    if (orderType) where.orderType = orderType;
    if (date) {
      const { Op } = require('sequelize');
      const start = new Date(`${date}T00:00:00`);
      const end = new Date(`${date}T23:59:59`);
      where.createdAt = { [Op.between]: [start, end] };
    }

    const orders = await Order.findAll({
      where,
      include: [
        { model: OrderItem, as: 'items', include: [{ model: MenuItem }] },
        { model: Table, as: 'table' },
      ],
      order: [['createdAt', 'DESC']],
    });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: 'Erreur serveur.', error: err.message });
  }
};

// GET /api/orders/:id
exports.getOrder = async (req, res) => {
  try {
    const order = await Order.findByPk(req.params.id, {
      include: [
        { model: OrderItem, as: 'items', include: [{ model: MenuItem }] },
        { model: Table, as: 'table' },
      ],
    });
    if (!order) return res.status(404).json({ message: 'Commande introuvable.' });
    res.json(order);
  } catch (err) {
    res.status(500).json({ message: 'Erreur serveur.', error: err.message });
  }
};

// POST /api/orders (public - placer une commande)
// body: { customerName, orderType, tableId, notes, items: [{ menuItemId, quantity }] }
exports.createOrder = async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const { customerName, orderType, tableId, notes, items } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      await t.rollback();
      return res.status(400).json({ message: 'La commande doit contenir au moins un article.' });
    }

    // Vérifier la disponibilité de la table si commande sur place
    if (orderType === 'sur_place' && tableId) {
      const table = await Table.findByPk(tableId, { transaction: t });
      if (!table) {
        await t.rollback();
        return res.status(404).json({ message: 'Table introuvable.' });
      }
      if (table.status === 'hors_service') {
        await t.rollback();
        return res.status(409).json({ message: 'Cette table est hors service.' });
      }
    }

    // Charger les plats et vérifier la disponibilité + le stock d'ingrédients
    const menuItemIds = items.map((i) => i.menuItemId);
    const menuItems = await MenuItem.findAll({
      where: { id: menuItemIds },
      include: [{ model: InventoryItem, as: 'ingredients', through: { attributes: ['quantityUsed'] } }],
      transaction: t,
    });

    const menuItemMap = {};
    menuItems.forEach((m) => { menuItemMap[m.id] = m; });

    // Vérifier disponibilité des plats et suffisance du stock
    const ingredientConsumption = {}; // inventoryItemId -> quantité totale nécessaire

    for (const line of items) {
      const menuItem = menuItemMap[line.menuItemId];
      if (!menuItem) {
        await t.rollback();
        return res.status(404).json({ message: `Plat introuvable (id: ${line.menuItemId}).` });
      }
      if (!menuItem.isAvailable) {
        await t.rollback();
        return res.status(409).json({ message: `Le plat "${menuItem.name}" n'est pas disponible actuellement.` });
      }
      const qty = line.quantity || 1;

      for (const ingredient of menuItem.ingredients) {
        const needed = ingredient.RecipeIngredient.quantityUsed * qty;
        ingredientConsumption[ingredient.id] = (ingredientConsumption[ingredient.id] || 0) + needed;
      }
    }

    // Vérifier que le stock est suffisant pour TOUS les ingrédients requis
    const inventoryIds = Object.keys(ingredientConsumption);
    if (inventoryIds.length > 0) {
      const inventoryItems = await InventoryItem.findAll({ where: { id: inventoryIds }, transaction: t });
      for (const inv of inventoryItems) {
        const needed = ingredientConsumption[inv.id];
        if (inv.quantityInStock < needed) {
          await t.rollback();
          return res.status(409).json({
            message: `Stock insuffisant pour "${inv.name}". Disponible: ${inv.quantityInStock} ${inv.unit}, requis: ${needed} ${inv.unit}.`,
          });
        }
      }

      // Déduction automatique du stock
      for (const inv of inventoryItems) {
        inv.quantityInStock -= ingredientConsumption[inv.id];
        await inv.save({ transaction: t });
      }
    }

    // Créer la commande
    let totalAmount = 0;
    const order = await Order.create({
      orderNumber: generateOrderNumber(),
      customerName,
      orderType: orderType || 'sur_place',
      tableId: orderType === 'sur_place' ? tableId : null,
      notes,
      status: 'confirmée',
    }, { transaction: t });

    for (const line of items) {
      const menuItem = menuItemMap[line.menuItemId];
      const qty = line.quantity || 1;
      const subtotal = menuItem.price * qty;
      totalAmount += subtotal;
      await OrderItem.create({
        orderId: order.id,
        menuItemId: menuItem.id,
        quantity: qty,
        unitPrice: menuItem.price,
        subtotal,
      }, { transaction: t });
    }

    order.totalAmount = totalAmount;
    await order.save({ transaction: t });

    // Marquer la table comme occupée
    if (orderType === 'sur_place' && tableId) {
      await Table.update({ status: 'occupée' }, { where: { id: tableId }, transaction: t });
    }

    await t.commit();

    const fullOrder = await Order.findByPk(order.id, {
      include: [
        { model: OrderItem, as: 'items', include: [{ model: MenuItem }] },
        { model: Table, as: 'table' },
      ],
    });
    res.status(201).json(fullOrder);
  } catch (err) {
    await t.rollback();
    res.status(500).json({ message: 'Erreur serveur.', error: err.message });
  }
};

// PATCH /api/orders/:id/status (admin) - mise à jour du statut (workflow cuisine)
exports.updateOrderStatus = async (req, res) => {
  try {
    const order = await Order.findByPk(req.params.id, { include: [{ model: Table, as: 'table' }] });
    if (!order) return res.status(404).json({ message: 'Commande introuvable.' });

    const { status } = req.body;
    const validStatuses = ['en_attente', 'confirmée', 'en_préparation', 'prête', 'servie', 'annulée'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: 'Statut invalide.' });
    }

    order.status = status;
    await order.save();

    // Libérer la table si la commande est servie ou annulée
    if ((status === 'servie' || status === 'annulée') && order.tableId) {
      const activeOrders = await Order.count({
        where: { tableId: order.tableId, status: ['en_attente', 'confirmée', 'en_préparation', 'prête'] },
      });
      if (activeOrders === 0) {
        await Table.update({ status: 'libre' }, { where: { id: order.tableId } });
      }
    }

    res.json(order);
  } catch (err) {
    res.status(500).json({ message: 'Erreur serveur.', error: err.message });
  }
};

// PATCH /api/orders/:id/payment (admin)
exports.updatePaymentStatus = async (req, res) => {
  try {
    const order = await Order.findByPk(req.params.id);
    if (!order) return res.status(404).json({ message: 'Commande introuvable.' });
    const { paymentStatus } = req.body;
    order.paymentStatus = paymentStatus;
    await order.save();
    res.json(order);
  } catch (err) {
    res.status(500).json({ message: 'Erreur serveur.', error: err.message });
  }
};
