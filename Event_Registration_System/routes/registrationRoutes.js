const express = require("express");
const router = express.Router();

const {

    register,
    getUserRegistrations,
    cancelRegistration

} = require("../controllers/registrationController");

router.post("/", register);

router.get("/:email", getUserRegistrations);
router.delete("/:id", cancelRegistration);

module.exports = router;