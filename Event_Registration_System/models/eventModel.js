const db = require("../database/database");

function getAllEvents() {

    const stmt = db.prepare("SELECT * FROM events");
    return stmt.all();
}

function getEventById(id) {

    const stmt = db.prepare(
        "SELECT * FROM events WHERE id = ?"
    );

    return stmt.get(id);
}

function addEvent(title, description, date, location){

    const stmt = db.prepare(`
        INSERT INTO events(title, description, date, location)
        VALUES(?,?,?,?)
        `);

        return stmt.run(title, description, date, location);
}
function deleteEvent(id){

    const stmt = db.prepare(`
        DELETE FROM events
        WHERE id = ?
    `);

    return stmt.run(id);

}

module.exports = {

    getAllEvents,
    getEventById,
    addEvent,
    deleteEvent

};