const { Table, Reservation, Order } = require('../models');
const { Op } = require('sequelize');

// GET /api/tables (public - liste des tables avec statut)
exports.getTables = async (req, res) => {
  try {
    const tables = await Table.findAll({ order: [['number', 'ASC']] });
    res.json(tables);
  } catch (err) {
    res.status(500).json({ message: 'Erreur serveur.', error: err.message });
  }
};

// GET /api/tables/availability?date=YYYY-MM-DD&time=HH:mm&partySize=4
// Vérifie quelles tables sont libres pour un créneau donné (en tenant compte des réservations existantes)
exports.checkAvailability = async (req, res) => {
  try {
    const { date, time, partySize } = req.query;
    if (!date || !time) {
      return res.status(400).json({ message: 'Date et heure requises.' });
    }
    const requestedSize = partySize ? Number(partySize) : 1;
    const requestedMinutes = toMinutes(time);

    const allTables = await Table.findAll({
      where: {
        status: { [Op.ne]: 'hors_service' },
        capacity: { [Op.gte]: requestedSize },
      },
      order: [['number', 'ASC']],
    });

    const reservationsOnDate = await Reservation.findAll({
      where: { reservationDate: date, status: { [Op.ne]: 'annulée' } },
    });

    const availableTables = allTables.filter((table) => {
      const conflicting = reservationsOnDate.filter((r) => r.tableId === table.id);
      return !conflicting.some((r) => {
        const rStart = toMinutes(r.reservationTime);
        const rEnd = rStart + (r.durationMinutes || 90);
        const reqEnd = requestedMinutes + 90;
        // conflit si les créneaux se chevauchent
        return requestedMinutes < rEnd && reqEnd > rStart;
      });
    });

    res.json({
      date,
      time,
      partySize: requestedSize,
      availableTables,
      totalAvailable: availableTables.length,
    });
  } catch (err) {
    res.status(500).json({ message: 'Erreur serveur.', error: err.message });
  }
};

function toMinutes(hhmm) {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + (m || 0);
}

// POST /api/tables (admin)
exports.createTable = async (req, res) => {
  try {
    const { number, capacity, location } = req.body;
    if (!number || !capacity) {
      return res.status(400).json({ message: 'Numéro et capacité requis.' });
    }
    const table = await Table.create({ number, capacity, location });
    res.status(201).json(table);
  } catch (err) {
    res.status(500).json({ message: 'Erreur serveur.', error: err.message });
  }
};

// PUT /api/tables/:id (admin)
exports.updateTable = async (req, res) => {
  try {
    const table = await Table.findByPk(req.params.id);
    if (!table) return res.status(404).json({ message: 'Table introuvable.' });
    const { number, capacity, location, status } = req.body;
    await table.update({ number, capacity, location, status });
    res.json(table);
  } catch (err) {
    res.status(500).json({ message: 'Erreur serveur.', error: err.message });
  }
};

// DELETE /api/tables/:id (admin)
exports.deleteTable = async (req, res) => {
  try {
    const table = await Table.findByPk(req.params.id);
    if (!table) return res.status(404).json({ message: 'Table introuvable.' });
    await table.destroy();
    res.json({ message: 'Table supprimée avec succès.' });
  } catch (err) {
    res.status(500).json({ message: 'Erreur serveur.', error: err.message });
  }
};
