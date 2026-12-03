const express = require("express");
const employeeController = require("../controllers/employeeController");

const router = express.Router();

// Show the employee dashboard
router.get("/", employeeController.dashboard);

// Show all assigned reviews
router.get("/reviews", employeeController.listReviews);

// Open an assigned review
router.get("/reviews/:id", employeeController.showReview);

// Submit feedback for an assigned review
router.post("/reviews/:id", employeeController.submitFeedback);

module.exports = router;