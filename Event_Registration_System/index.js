const express = require("express");
const path = require("path");
require("./database/database");
const eventRoutes = require("./routes/eventRoutes");
const registrationRoutes = require("./routes/registrationRoutes");
const app = express();
const PORT = 3000;

// middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// frontend
app.use(express.static(path.join(__dirname, "public")));

// routes API
app.use("/events", eventRoutes);
app.use("/registrations", registrationRoutes);

// lancement du serveur
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});