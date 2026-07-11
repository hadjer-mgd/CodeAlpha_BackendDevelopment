const Database = require("better-sqlite3");
const db = new Database("events.db");

// Table Events
db.prepare(`
CREATE TABLE IF NOT EXISTS events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    date TEXT NOT NULL,
    location TEXT NOT NULL

)
`).run();

// Table Registrations
db.prepare(`
CREATE TABLE IF NOT EXISTS registrations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_name TEXT NOT NULL,
    user_email TEXT NOT NULL,
    event_id INTEGER NOT NULL,
    FOREIGN KEY(event_id) REFERENCES events(id)

)
`).run();


const count = db.prepare("SELECT COUNT(*) as total FROM events").get();

if(count.total === 0){
    const insert = db.prepare(
        `INSERT INTO events(title,description,date,location)
         VALUES(?,?,?,?)`
    );

    insert.run(
        "Hackathon",
        "Programming competition",
        "2026-08-10",
        "Algiers"
    );

    insert.run(
        "AI Workshop",
        "Artificial Intelligence Training",
        "2026-09-15",
        "USTHB"
    );
    
    insert.run(
        "Web Development Bootcamp",
        "Learn Full Stack Development",
        "2026-10-05",
        "Oran"
    );

}

console.log("Database Connected");
module.exports = db;