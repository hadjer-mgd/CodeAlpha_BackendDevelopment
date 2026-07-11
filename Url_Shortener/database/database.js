const Database = require("better-sqlite3");
const db = new Database("urls.db");

db.prepare(`
CREATE TABLE IF NOT EXISTS urls (

    id INTEGER PRIMARY KEY AUTOINCREMENT,

    original_url TEXT NOT NULL,

    short_code TEXT UNIQUE NOT NULL

)
`).run();

console.log("Database connected successfully.");

module.exports = db;