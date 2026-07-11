const jwt = require('jsonwebtoken');
const { Admin } = require('../models');
require('dotenv').config();

const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Accès non autorisé. Token manquant.' });
    }
    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const admin = await Admin.findByPk(decoded.id, { attributes: { exclude: ['password'] } });
    if (!admin) {
      return res.status(401).json({ message: 'Utilisateur introuvable.' });
    }
    req.admin = admin;
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Token invalide ou expiré.' });
  }
};

// Restreint l'accès selon le rôle
const authorize = (...roles) => (req, res, next) => {
  if (!req.admin || !roles.includes(req.admin.role)) {
    return res.status(403).json({ message: "Vous n'avez pas les droits nécessaires." });
  }
  next();
};

module.exports = { protect, authorize };
