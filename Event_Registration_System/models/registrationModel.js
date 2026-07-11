const db = require("../database/database");
function registerUser(userName, userEmail, eventId) {

    const stmt = db.prepare(

        `INSERT INTO registrations
        (user_name,user_email,event_id)
        VALUES(?,?,?)`

    );

    return stmt.run(

        userName,
        userEmail,
        eventId

    );

}

function getRegistrations(email) {

    const stmt = db.prepare(

        `SELECT
            registrations.id,
            events.title,
            events.date,
            events.location
        FROM registrations
        JOIN events
        ON registrations.event_id = events.id
        WHERE registrations.user_email = ?`

    );

    return stmt.all(email);

}

function deleteRegistration(id){

    const stmt = db.prepare(

        "DELETE FROM registrations WHERE id=?"

    );

    return stmt.run(id);

}

module.exports={

    registerUser,
    getRegistrations,
    deleteRegistration

};