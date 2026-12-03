const express = require("express");
const habitController = require("../controllers/habitController");

const router = express.Router();

// Show all habits
router.get("/", habitController.showHabits);

// Show the add habit form
router.get("/habits/add", habitController.showAddHabit);

// Save a new habit
router.post("/habits", habitController.createHabit);

// Show one habit and its seven-day history
router.get("/habits/:id", habitController.showHabitDetails);

// Update a habit's status for one day
router.post("/habits/:id/status", habitController.updateStatus);

module.exports = router;
