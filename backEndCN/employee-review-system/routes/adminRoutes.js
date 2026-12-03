const express = require("express");
const adminController = require("../controllers/adminController");

const router = express.Router();

// Admin dashboard
router.get("/", adminController.dashboard);

// Employee list and creation
router.get("/employees", adminController.listEmployees);
router.get("/employees/new", adminController.newEmployee);
router.post("/employees/new", adminController.createEmployee);

// Edit and remove an employee
router.get("/employees/:id/edit", adminController.editEmployee);
router.post("/employees/:id/edit", adminController.updateEmployee);
router.post("/employees/:id/remove", adminController.removeEmployee);

// Performance review list and creation
router.get("/reviews", adminController.listReviews);
router.get("/reviews/new", adminController.newReview);
router.post("/reviews/new", adminController.createReview);

// Edit a performance review
router.get("/reviews/:id/edit", adminController.editReview);
router.post("/reviews/:id/edit", adminController.updateReview);

// Assign employees to provide feedback
router.get("/reviews/:id/assign", adminController.showAssignments);
router.post("/reviews/:id/assign", adminController.saveAssignments);

module.exports = router;