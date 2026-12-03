const mongoose = require("mongoose");

const reportStatuses = [
  "Negative",
  "Travelled-Quarantine",
  "Symptoms-Quarantine",
  "Positive-Admit"
];

const reportSchema = new mongoose.Schema({
  patient: { type: mongoose.Schema.Types.ObjectId, ref: "Patient", required: true },
  doctor: { type: mongoose.Schema.Types.ObjectId, ref: "Doctor", required: true },
  status: { type: String, required: true, enum: reportStatuses },
  date: { type: Date, required: true, default: Date.now }
}, { versionKey: false });

const Report = mongoose.model("Report", reportSchema);

module.exports = { Report, reportStatuses };
