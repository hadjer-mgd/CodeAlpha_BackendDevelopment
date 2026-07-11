const { Order, OrderItem, MenuItem, InventoryItem, sequelize } = require('../models');
const { Op } = require('sequelize');

// GET /api/reports/daily-sales?date=YYYY-MM-DD
exports.getDailySales = async (req, res) => {
  try {
    const date = req.query.date || new Date().toISOString().slice(0, 10);
    const start = new Date(`${date}T00:00:00`);
    const end = new Date(`${date}T23:59:59`);

    const orders = await Order.findAll({
      where: {
        createdAt: { [Op.between]: [start, end] },
        status: { [Op.ne]: 'annulée' },
      },
      include: [{ model: OrderItem, as: 'items', include: [{ model: MenuItem }] }],
    });

    const totalRevenue = orders.reduce((sum, o) => sum + o.totalAmount, 0);
    const totalOrders = orders.length;

    const itemSales = {};
    for (const order of orders) {
      for (const item of order.items) {
        const name = item.MenuItem ? item.MenuItem.name : `#${item.menuItemId}`;
        if (!itemSales[name]) itemSales[name] = { name, quantitySold: 0, revenue: 0 };
        itemSales[name].quantitySold += item.quantity;
        itemSales[name].revenue += item.subtotal;
      }
    }

    const topItems = Object.values(itemSales).sort((a, b) => b.quantitySold - a.quantitySold);

    const byOrderType = {};
    for (const order of orders) {
      byOrderType[order.orderType] = (byOrderType[order.orderType] || 0) + order.totalAmount;
    }

    res.json({
      date,
      totalRevenue: Math.round(totalRevenue * 100) / 100,
      totalOrders,
      averageOrderValue: totalOrders ? Math.round((totalRevenue / totalOrders) * 100) / 100 : 0,
      topItems,
      revenueByOrderType: byOrderType,
    });
  } catch (err) {
    res.status(500).json({ message: 'Erreur serveur.', error: err.message });
  }
};

// GET /api/reports/sales-range?start=YYYY-MM-DD&end=YYYY-MM-DD
exports.getSalesRange = async (req, res) => {
  try {
    const { start, end } = req.query;
    if (!start || !end) return res.status(400).json({ message: 'Dates de début et fin requises.' });

    const startDate = new Date(`${start}T00:00:00`);
    const endDate = new Date(`${end}T23:59:59`);

    const orders = await Order.findAll({
      where: { createdAt: { [Op.between]: [startDate, endDate] }, status: { [Op.ne]: 'annulée' } },
    });

    const dailyMap = {};
    for (const order of orders) {
      const day = order.createdAt.toISOString().slice(0, 10);
      if (!dailyMap[day]) dailyMap[day] = { date: day, revenue: 0, orders: 0 };
      dailyMap[day].revenue += order.totalAmount;
      dailyMap[day].orders += 1;
    }

    const daily = Object.values(dailyMap).sort((a, b) => a.date.localeCompare(b.date));
    const totalRevenue = daily.reduce((sum, d) => sum + d.revenue, 0);

    res.json({ start, end, totalRevenue: Math.round(totalRevenue * 100) / 100, daily });
  } catch (err) {
    res.status(500).json({ message: 'Erreur serveur.', error: err.message });
  }
};

// GET /api/reports/stock-alerts
exports.getStockAlerts = async (req, res) => {
  try {
    const items = await InventoryItem.findAll();
    const alerts = items
      .filter((i) => i.quantityInStock <= i.alertThreshold)
      .map((i) => ({
        id: i.id,
        name: i.name,
        quantityInStock: i.quantityInStock,
        alertThreshold: i.alertThreshold,
        unit: i.unit,
        severity: i.quantityInStock <= 0 ? 'rupture' : 'faible',
      }));
    res.json({ count: alerts.length, alerts });
  } catch (err) {
    res.status(500).json({ message: 'Erreur serveur.', error: err.message });
  }
};

// GET /api/reports/dashboard - vue d'ensemble pour l'admin
exports.getDashboardSummary = async (req, res) => {
  try {
    const today = new Date().toISOString().slice(0, 10);
    const start = new Date(`${today}T00:00:00`);
    const end = new Date(`${today}T23:59:59`);

    const todayOrders = await Order.findAll({
      where: { createdAt: { [Op.between]: [start, end] }, status: { [Op.ne]: 'annulée' } },
    });
    const pendingOrders = await Order.count({
      where: { status: ['en_attente', 'confirmée', 'en_préparation'] },
    });
    const inventoryItems = await InventoryItem.findAll();
    const lowStockCount = inventoryItems.filter((i) => i.quantityInStock <= i.alertThreshold).length;

    const todayRevenue = todayOrders.reduce((sum, o) => sum + o.totalAmount, 0);

    res.json({
      todayRevenue: Math.round(todayRevenue * 100) / 100,
      todayOrdersCount: todayOrders.length,
      pendingOrders,
      lowStockCount,
    });
  } catch (err) {
    res.status(500).json({ message: 'Erreur serveur.', error: err.message });
  }
};
