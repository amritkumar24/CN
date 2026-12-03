const mongoose = require("mongoose");
const Patient = require("../models/Patient");
const { Report, reportStatuses } = require("../models/Report");

// Both patient report routes need an existing patient.
async function findPatient(req, res, next) {
  if (!mongoose.isObjectIdOrHexString(req.params.id)) {
    return res.status(400).json({ message: "Invalid patient ID" });
  }

  const patient = await Patient.findById(req.params.id).select("_id");
  if (!patient) {
    return res.status(404).json({ message: "Patient not found" });
  }

  req.patientId = patient._id;
  next();
}

async function createReport(req, res) {
  const { status } = req.body || {};
  if (!reportStatuses.includes(status)) {
    return res.status(400).json({ message: "Invalid report status" });
  }

  // The JWT identifies the doctor, and the model supplies the date.
  const report = await Report.create({
    patient: req.patientId,
    doctor: req.doctorId,
    status
  });

  return res.status(201).json({ message: "Report created successfully", report });
}

async function listPatientReports(req, res) {
  const reports = await Report.find({ patient: req.patientId }).sort({ date: 1, _id: 1 });
  return res.json(reports);
}

async function listReportsByStatus(req, res) {
  const { status } = req.params;
  if (!reportStatuses.includes(status)) {
    return res.status(400).json({ message: "Invalid report status" });
  }

  // Show names in the status list while keeping contact details and hashes private.
  const reports = await Report.find({ status })
    .populate("patient", "name")
    .populate("doctor", "username")
    .sort({ date: 1, _id: 1 });

  return res.json(reports);
}

module.exports = { findPatient, createReport, listPatientReports, listReportsByStatus };
