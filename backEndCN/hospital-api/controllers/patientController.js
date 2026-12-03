const Patient = require("../models/Patient");

async function registerPatient(req, res) {
  const { name, phone, age, gender } = req.body || {};

  if (typeof phone !== "string" || !/^\d{7,15}$/.test(phone.trim())) {
    return res.status(400).json({ message: "Phone must be a string with 7 to 15 digits" });
  }

  const phoneNumber = phone.trim();
  const existingPatient = await Patient.findOne({ phone: phoneNumber });

  // A returning patient can be looked up using just their phone number.
  if (existingPatient) {
    return res.json({ message: "Patient already registered", patient: existingPatient });
  }

  if (typeof name !== "string" || !name.trim() ||
      !Number.isInteger(age) || age < 0 ||
      typeof gender !== "string" || !gender.trim()) {
    return res.status(400).json({
      message: "Enter a name, a non-negative whole number for age, and a gender"
    });
  }

  try {
    const patient = await Patient.create({ name, phone: phoneNumber, age, gender });
    return res.status(201).json({ message: "Patient registered successfully", patient });
  } catch (error) {
    // Another request may have saved this phone number after the first lookup.
    if (error.code === 11000) {
      const patient = await Patient.findOne({ phone: phoneNumber });
      if (patient) {
        return res.json({ message: "Patient already registered", patient });
      }
    }
    throw error;
  }
}

module.exports = { registerPatient };
