const mongoose = require("mongoose");

const patientSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  // Store phone numbers as strings so leading zeros are kept.
  phone: { type: String, required: true, trim: true, unique: true, match: /^\d{7,15}$/ },
  age: { type: Number, required: true, min: 0, validate: Number.isInteger },
  gender: { type: String, required: true, trim: true }
}, { versionKey: false });

module.exports = mongoose.model("Patient", patientSchema);
