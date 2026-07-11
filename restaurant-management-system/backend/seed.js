require('dotenv').config();
const {
  sequelize, Admin, MenuItem, InventoryItem,
  RecipeIngredient, Table, Reservation, Order, OrderItem,
} = require('./models');

async function seed() {
  try {
    await sequelize.sync({ force: true });
    console.log('🗑️  Base de données réinitialisée.');

    // --- Admin ---
    await Admin.create({
      name: 'Administrateur Principal',
      email: process.env.ADMIN_DEFAULT_EMAIL || 'admin@restaurant.com',
      password: process.env.ADMIN_DEFAULT_PASSWORD || 'Admin123!',
      role: 'admin',
    });
    await Admin.create({
      name: 'Sarah Manager',
      email: 'manager@restaurant.com',
      password: 'Manager123!',
      role: 'manager',
    });
    console.log('✅ Comptes admin créés.');

    // --- Inventaire ---
    const inventoryData = [
      { name: 'Tomates', unit: 'kg', quantityInStock: 20, alertThreshold: 5, costPerUnit: 150 },
      { name: 'Pâtes', unit: 'kg', quantityInStock: 30, alertThreshold: 8, costPerUnit: 120 },
      { name: 'Fromage mozzarella', unit: 'kg', quantityInStock: 15, alertThreshold: 4, costPerUnit: 900 },
      { name: 'Viande hachée', unit: 'kg', quantityInStock: 10, alertThreshold: 3, costPerUnit: 1200 },
      { name: 'Poulet', unit: 'kg', quantityInStock: 12, alertThreshold: 3, costPerUnit: 800 },
      { name: 'Pommes de terre', unit: 'kg', quantityInStock: 25, alertThreshold: 6, costPerUnit: 80 },
      { name: 'Salade verte', unit: 'kg', quantityInStock: 8, alertThreshold: 2, costPerUnit: 200 },
      { name: 'Huile d\'olive', unit: 'L', quantityInStock: 10, alertThreshold: 2, costPerUnit: 600 },
      { name: 'Farine', unit: 'kg', quantityInStock: 2, alertThreshold: 5, costPerUnit: 90 }, // stock faible volontaire
      { name: 'Œufs', unit: 'unité', quantityInStock: 3, alertThreshold: 12, costPerUnit: 25 }, // stock faible volontaire
      { name: 'Jus d\'orange', unit: 'L', quantityInStock: 15, alertThreshold: 3, costPerUnit: 300 },
      { name: 'Café en grains', unit: 'kg', quantityInStock: 5, alertThreshold: 1, costPerUnit: 2200 },
    ];
    const inventoryItems = {};
    for (const data of inventoryData) {
      inventoryItems[data.name] = await InventoryItem.create(data);
    }
    console.log('✅ Inventaire créé (12 articles).');

    // --- Menu ---
    const menuData = [
      {
        name: 'Pâtes Bolognaise', category: 'plat', price: 850,
        description: 'Pâtes fraîches accompagnées d\'une sauce bolognaise mijotée.',
        prepTimeMinutes: 20,
        ingredients: [
          { name: 'Pâtes', qty: 0.25 },
          { name: 'Viande hachée', qty: 0.2 },
          { name: 'Tomates', qty: 0.15 },
        ],
      },
      {
        name: 'Pizza Margherita', category: 'plat', price: 900,
        description: 'Pizza classique tomate, mozzarella et basilic frais.',
        prepTimeMinutes: 18,
        ingredients: [
          { name: 'Farine', qty: 0.2 },
          { name: 'Tomates', qty: 0.15 },
          { name: 'Fromage mozzarella', qty: 0.15 },
        ],
      },
      {
        name: 'Poulet Grillé & Frites', category: 'plat', price: 1100,
        description: 'Filet de poulet grillé, servi avec des frites maison.',
        prepTimeMinutes: 25,
        ingredients: [
          { name: 'Poulet', qty: 0.3 },
          { name: 'Pommes de terre', qty: 0.3 },
          { name: 'Huile d\'olive', qty: 0.05 },
        ],
      },
      {
        name: 'Salade César', category: 'entrée', price: 550,
        description: 'Salade verte, poulet grillé, croutons et sauce César.',
        prepTimeMinutes: 10,
        ingredients: [
          { name: 'Salade verte', qty: 0.15 },
          { name: 'Poulet', qty: 0.1 },
        ],
      },
      {
        name: 'Omelette Nature', category: 'plat', price: 400,
        description: 'Omelette moelleuse aux œufs frais.',
        prepTimeMinutes: 8,
        ingredients: [
          { name: 'Œufs', qty: 3 },
        ],
      },
      {
        name: 'Tiramisu', category: 'dessert', price: 450,
        description: 'Dessert italien traditionnel au café et mascarpone.',
        prepTimeMinutes: 5,
        ingredients: [],
      },
      {
        name: 'Jus d\'Orange Frais', category: 'boisson', price: 250,
        description: 'Jus d\'orange pressé maison.',
        prepTimeMinutes: 3,
        ingredients: [
          { name: 'Jus d\'orange', qty: 0.25 },
        ],
      },
      {
        name: 'Café Expresso', category: 'boisson', price: 150,
        description: 'Café expresso italien.',
        prepTimeMinutes: 3,
        ingredients: [
          { name: 'Café en grains', qty: 0.02 },
        ],
      },
      {
        name: 'Frites Maison', category: 'accompagnement', price: 300,
        description: 'Frites croustillantes faites maison.',
        prepTimeMinutes: 10,
        ingredients: [
          { name: 'Pommes de terre', qty: 0.25 },
        ],
      },
    ];

    const menuItems = {};
    for (const data of menuData) {
      const item = await MenuItem.create({
        name: data.name,
        description: data.description,
        category: data.category,
        price: data.price,
        prepTimeMinutes: data.prepTimeMinutes,
        isAvailable: true,
      });
      for (const ing of data.ingredients) {
        await RecipeIngredient.create({
          menuItemId: item.id,
          inventoryItemId: inventoryItems[ing.name].id,
          quantityUsed: ing.qty,
        });
      }
      menuItems[data.name] = item;
    }
    console.log('✅ Menu créé (9 plats).');

    // --- Tables ---
    const tableData = [
      { number: 1, capacity: 2, location: 'intérieur' },
      { number: 2, capacity: 2, location: 'intérieur' },
      { number: 3, capacity: 4, location: 'intérieur' },
      { number: 4, capacity: 4, location: 'intérieur' },
      { number: 5, capacity: 6, location: 'salon privé' },
      { number: 6, capacity: 2, location: 'terrasse' },
      { number: 7, capacity: 4, location: 'terrasse' },
      { number: 8, capacity: 8, location: 'étage' },
    ];
    const tables = {};
    for (const data of tableData) {
      tables[data.number] = await Table.create(data);
    }
    console.log('✅ 8 tables créées.');

    // --- Réservations de démo ---
    const today = new Date().toISOString().slice(0, 10);
    await Reservation.create({
      customerName: 'Amine Belkacem',
      customerPhone: '0555123456',
      customerEmail: 'amine.b@example.com',
      partySize: 4,
      reservationDate: today,
      reservationTime: '19:30',
      tableId: tables[3].id,
      status: 'confirmée',
      notes: 'Anniversaire, prévoir un dessert surprise.',
    });
    await Reservation.create({
      customerName: 'Yasmine Cherif',
      customerPhone: '0666987654',
      partySize: 2,
      reservationDate: today,
      reservationTime: '20:00',
      tableId: tables[6].id,
      status: 'confirmée',
    });
    console.log('✅ Réservations de démonstration créées.');

    // --- Commande de démo (pour tester le reporting) ---
    const order = await Order.create({
      orderNumber: `CMD-DEMO001`,
      customerName: 'Client Comptoir',
      orderType: 'sur_place',
      tableId: tables[1].id,
      status: 'servie',
      paymentStatus: 'payé',
    });
    const line1 = menuItems['Pâtes Bolognaise'];
    const line2 = menuItems['Jus d\'Orange Frais'];
    await OrderItem.create({ orderId: order.id, menuItemId: line1.id, quantity: 2, unitPrice: line1.price, subtotal: line1.price * 2 });
    await OrderItem.create({ orderId: order.id, menuItemId: line2.id, quantity: 2, unitPrice: line2.price, subtotal: line2.price * 2 });
    order.totalAmount = line1.price * 2 + line2.price * 2;
    await order.save();
    console.log('✅ Commande de démonstration créée.');

    console.log('\n🎉 Base de données peuplée avec succès !');
    console.log(`\n🔑 Connexion admin : ${process.env.ADMIN_DEFAULT_EMAIL || 'admin@restaurant.com'} / ${process.env.ADMIN_DEFAULT_PASSWORD || 'Admin123!'}`);
    process.exit(0);
  } catch (err) {
    console.error('❌ Erreur lors du seed:', err);
    process.exit(1);
  }
}

seed();
