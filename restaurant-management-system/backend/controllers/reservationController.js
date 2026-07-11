const { Reservation, Table } = require('../models');
const { Op } = require('sequelize');

function toMinutes(hhmm) {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + (m || 0);
}

async function isTableFree(tableId, date, time, duration, excludeReservationId = null) {
  const where = { tableId, reservationDate: date, status: { [Op.ne]: 'annulée' } };
  if (excludeReservationId) where.id = { [Op.ne]: excludeReservationId };
  const existing = await Reservation.findAll({ where });

  const start = toMinutes(time);
  const end = start + duration;

  return !existing.some((r) => {
    const rStart = toMinutes(r.reservationTime);
    const rEnd = rStart + (r.durationMinutes || 90);
    return start < rEnd && end > rStart;
  });
}

// GET /api/reservations (admin - liste, filtrable par date/statut)
exports.getReservations = async (req, res) => {
  try {
    const { date, status } = req.query;
    const where = {};
    if (date) where.reservationDate = date;
    if (status) where.status = status;
    const reservations = await Reservation.findAll({
      where,
      include: [{ model: Table, as: 'table' }],
      order: [['reservationDate', 'ASC'], ['reservationTime', 'ASC']],
    });
    res.json(reservations);
  } catch (err) {
    res.status(500).json({ message: 'Erreur serveur.', error: err.message });
  }
};

// POST /api/reservations (public - créer une réservation)
exports.createReservation = async (req, res) => {
  try {
    const {
      customerName, customerPhone, customerEmail,
      partySize, reservationDate, reservationTime,
      durationMinutes, tableId, notes,
    } = req.body;

    if (!customerName || !customerPhone || !partySize || !reservationDate || !reservationTime) {
      return res.status(400).json({ message: 'Champs requis manquants pour la réservation.' });
    }

    let assignedTableId = tableId;
    const duration = durationMinutes || 90;

    if (assignedTableId) {
      const free = await isTableFree(assignedTableId, reservationDate, reservationTime, duration);
      if (!free) {
        return res.status(409).json({ message: 'Cette table n\'est pas disponible sur ce créneau.' });
      }
    } else {
      // Auto-assignation : chercher une table libre de capacité suffisante
      const candidateTables = await Table.findAll({
        where: { capacity: { [Op.gte]: partySize }, status: { [Op.ne]: 'hors_service' } },
        order: [['capacity', 'ASC']],
      });
      for (const t of candidateTables) {
        const free = await isTableFree(t.id, reservationDate, reservationTime, duration);
        if (free) {
          assignedTableId = t.id;
          break;
        }
      }
      if (!assignedTableId) {
        return res.status(409).json({ message: 'Aucune table disponible pour ce créneau et cette taille de groupe.' });
      }
    }

    const reservation = await Reservation.create({
      customerName, customerPhone, customerEmail,
      partySize, reservationDate, reservationTime,
      durationMinutes: duration, tableId: assignedTableId, notes,
    });

    const fullReservation = await Reservation.findByPk(reservation.id, { include: [{ model: Table, as: 'table' }] });
    res.status(201).json(fullReservation);
  } catch (err) {
    res.status(500).json({ message: 'Erreur serveur.', error: err.message });
  }
};

// PUT /api/reservations/:id (admin)
exports.updateReservation = async (req, res) => {
  try {
    const reservation = await Reservation.findByPk(req.params.id);
    if (!reservation) return res.status(404).json({ message: 'Réservation introuvable.' });

    const { status, reservationDate, reservationTime, partySize, tableId, notes, durationMinutes } = req.body;

    if ((reservationDate || reservationTime || tableId) ) {
      const newDate = reservationDate || reservation.reservationDate;
      const newTime = reservationTime || reservation.reservationTime;
      const newTableId = tableId || reservation.tableId;
      const newDuration = durationMinutes || reservation.durationMinutes;
      const free = await isTableFree(newTableId, newDate, newTime, newDuration, reservation.id);
      if (!free) {
        return res.status(409).json({ message: 'Cette table n\'est pas disponible sur ce nouveau créneau.' });
      }
    }

    await reservation.update({ status, reservationDate, reservationTime, partySize, tableId, notes, durationMinutes });
    const updated = await Reservation.findByPk(reservation.id, { include: [{ model: Table, as: 'table' }] });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: 'Erreur serveur.', error: err.message });
  }
};

// DELETE /api/reservations/:id (admin)
exports.cancelReservation = async (req, res) => {
  try {
    const reservation = await Reservation.findByPk(req.params.id);
    if (!reservation) return res.status(404).json({ message: 'Réservation introuvable.' });
    reservation.status = 'annulée';
    await reservation.save();
    res.json({ message: 'Réservation annulée avec succès.', reservation });
  } catch (err) {
    res.status(500).json({ message: 'Erreur serveur.', error: err.message });
  }
};
