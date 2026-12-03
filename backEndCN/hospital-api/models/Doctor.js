const mongoose = require("mongoose");

const doctorSchema = new mongoose.Schema({
  username: { type: String, required: true, trim: true, unique: true },
  // Only the login controller needs to read the password hash.
  password: { type: String, required: true, select: false }
}, { versionKey: false });

module.exports = mongoose.model("Doctor", doctorSchema);
