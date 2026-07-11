# 🍽️ Restaurant Management System

Système complet de gestion de restaurant : commandes, tables, réservations, inventaire, et reporting, avec un panneau d'administration sécurisé.

## 🏗️ Architecture

```
restaurant-management-system/
├── backend/          Express.js + Sequelize + SQLite
└── frontend/         React + Vite + Tailwind CSS
```

### Backend
- **Express.js** + **Sequelize** (ORM) + **SQLite**
- Authentification **JWT** pour l'espace admin (rôles : admin, manager, staff)
- Modèles : `MenuItem`, `InventoryItem`, `RecipeIngredient` (liaison plat ↔ ingrédient), `Table`, `Reservation`, `Order`, `OrderItem`, `Admin`
- Logique métier :
  - Vérification de disponibilité des tables (chevauchement de créneaux)
  - Déduction automatique du stock à chaque commande (transaction atomique, rollback si stock insuffisant)
  - Workflow de statut des commandes : `en_attente → confirmée → en_préparation → prête → servie` (ou `annulée`)
  - Libération automatique de la table quand la commande est servie/annulée

### Frontend
- **React 18** + **React Router** + **Tailwind CSS** + **Recharts** (graphiques) + **lucide-react** (icônes)
- Espace **public** : accueil, menu (filtrage par catégorie), panier, commande, réservation avec vérification de disponibilité en direct
- Espace **admin** protégé (JWT) : tableau de bord, commandes, menu (CRUD + gestion des recettes/ingrédients), tables, réservations, inventaire (avec réapprovisionnement), rapports (ventes du jour, ventes sur 7 jours, top plats, alertes de stock)

## 🚀 Installation et lancement

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env
npm run seed     # crée la base de données avec des données de démonstration
npm run dev      # démarre le serveur sur http://localhost:5000
```

### 2. Frontend

Dans un second terminal :

```bash
cd frontend
npm install
npm run dev      # démarre l'application sur http://localhost:5173
```

Le frontend est configuré pour proxy-er automatiquement `/api` vers `http://localhost:5000`.

## 🔑 Identifiants de démonstration (après `npm run seed`)

| Rôle    | Email                    | Mot de passe |
|---------|--------------------------|--------------|
| admin   | admin@restaurant.com     | Admin123!    |
| manager | manager@restaurant.com   | Manager123!  |

## 📡 Aperçu des routes API principales

| Méthode | Route                              | Accès       | Description |
|---------|-------------------------------------|-------------|--------------|
| POST    | `/api/auth/login`                   | Public      | Connexion admin |
| GET     | `/api/menu`                         | Public      | Liste du menu |
| POST    | `/api/menu`                         | Admin       | Créer un plat |
| GET     | `/api/tables/availability`          | Public      | Vérifier la disponibilité |
| POST    | `/api/reservations`                 | Public      | Créer une réservation |
| POST    | `/api/orders`                       | Public      | Passer une commande (déduit le stock) |
| PATCH   | `/api/orders/:id/status`            | Admin       | Changer le statut d'une commande |
| GET     | `/api/inventory`                    | Admin       | Liste de l'inventaire |
| PATCH   | `/api/inventory/:id/restock`        | Admin       | Réapprovisionner un article |
| GET     | `/api/reports/dashboard`            | Admin       | Résumé du jour |
| GET     | `/api/reports/daily-sales`          | Admin       | Ventes du jour + top plats |
| GET     | `/api/reports/sales-range`          | Admin       | Ventes sur une période |
| GET     | `/api/reports/stock-alerts`         | Admin       | Articles en stock faible/rupture |

## 📝 Notes

- Base de données : SQLite (fichier `backend/database.sqlite`), aucune installation de SGBD requise.
- Le seed (`npm run seed`) **réinitialise entièrement** la base de données (`force: true`).
- Pensez à changer `JWT_SECRET` dans `.env` avant tout déploiement réel.
