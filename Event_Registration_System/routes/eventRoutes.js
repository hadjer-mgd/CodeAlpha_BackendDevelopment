const express = require("express");
const router = express.Router();
console.log("eventRoutes loaded");
const {

    getEvents,
    getEvent,
    createEvent,
    removeEvent

} = require("../controllers/eventController");

router.get("/", getEvents);
router.get("/:id", getEvent);
router.post("/",createEvent);
router.delete("/:id", removeEvent);

module.exports = router;