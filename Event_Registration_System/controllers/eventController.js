const Event = require("../models/eventModel");

function getEvents(req, res) {

    const events = Event.getAllEvents();

    res.json(events);

}

function getEvent(req, res) {

    const id = req.params.id;

    const event = Event.getEventById(id);

    if (!event) {

        return res.status(404).json({
            message: "Event not found"
        });

    }

    res.json(event);

}

function createEvent(req, res) {

    const {
        title,
        description,
        date,
        location
    } = req.body;

    if (!title || !description || !date || !location) {

        return res.status(400).json({
            message: "All fields are required"
        });

    }

    Event.addEvent(
        title,
        description,
        date,
        location
    );

    res.json({
        message: "Event added successfully"
    });

}
function removeEvent(req, res){

    const id = req.params.id;
    Event.deleteEvent(id);
    res.json({

        message:"Event deleted successfully"

    });

}

module.exports = {
    getEvents,
    getEvent,
    createEvent,
    removeEvent
};