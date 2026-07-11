const jwt = require('jsonwebtoken');
const { Admin } = require('../models');
require('dotenv').config();

const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

// POST /api/auth/login
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email et mot de passe requis.' });
    }
    const admin = await Admin.findOne({ where: { email } });
    if (!admin || !(await admin.comparePassword(password))) {
      return res.status(401).json({ message: 'Identifiants incorrects.' });
    }
    const token = generateToken(admin.id);
    res.json({
      token,
      admin: { id: admin.id, name: admin.name, email: admin.email, role: admin.role },
    });
  } catch (err) {
    res.status(500).json({ message: 'Erreur serveur.', error: err.message });
  }
};

// POST /api/auth/register (création d'un compte staff, réservé à un admin)
exports.register = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Champs requis manquants.' });
    }
    const exists = await Admin.findOne({ where: { email } });
    if (exists) {
      return res.status(409).json({ message: 'Cet email est déjà utilisé.' });
    }
    const admin = await Admin.create({ name, email, password, role: role || 'staff' });
    res.status(201).json({
      admin: { id: admin.id, name: admin.name, email: admin.email, role: admin.role },
    });
  } catch (err) {
    res.status(500).json({ message: 'Erreur serveur.', error: err.message });
  }
};

// GET /api/auth/me
exports.me = async (req, res) => {
  res.json({ admin: req.admin });
};

// GET /api/auth/users (liste des comptes, réservé à un admin)
exports.listAdmins = async (req, res) => {
  try {
    const admins = await Admin.findAll({
      attributes: { exclude: ['password'] },
      order: [['createdAt', 'ASC']],
    });
    res.json(admins);
  } catch (err) {
    res.status(500).json({ message: 'Erreur serveur.', error: err.message });
  }
};

// DELETE /api/auth/users/:id (réservé à un admin)
exports.deleteAdmin = async (req, res) => {
  try {
    if (Number(req.params.id) === req.admin.id) {
      return res.status(400).json({ message: 'Vous ne pouvez pas supprimer votre propre compte.' });
    }
    const admin = await Admin.findByPk(req.params.id);
    if (!admin) return res.status(404).json({ message: 'Compte introuvable.' });
    await admin.destroy();
    res.json({ message: 'Compte supprimé avec succès.' });
  } catch (err) {
    res.status(500).json({ message: 'Erreur serveur.', error: err.message });
  }
};
