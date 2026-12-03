const express = require("express");
const { registerPatient } = require("../controllers/patientController");
const { findPatient, createReport, listPatientReports } = require("../controllers/reportController");
const requireDoctor = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/register", requireDoctor, registerPatient);
router.post("/:id/create_report", requireDoctor, findPatient, createReport);
router.get("/:id/all_reports", requireDoctor, findPatient, listPatientReports);

module.exports = router;
