const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const Doctor = require("../models/Doctor");

async function registerDoctor(req, res) {
  const { username, password } = req.body || {};

  if (typeof username !== "string" || !username.trim()) {
    return res.status(400).json({ message: "Username is required" });
  }

  // Bcrypt uses at most 72 bytes of a password.
  if (typeof password !== "string" || !password.trim() ||
      password.length < 8 || Buffer.byteLength(password, "utf8") > 72) {
    return res.status(400).json({
      message: "Password must have at least 8 characters, include a non-space character, and use at most 72 bytes"
    });
  }

  const passwordHash = await bcrypt.hash(password, 12);

  try {
    await Doctor.create({ username: username.trim(), password: passwordHash });
  } catch (error) {
    // MongoDB's unique index also catches two requests sent at the same time.
    if (error.code === 11000) {
      return res.status(409).json({ message: "Username already exists" });
    }
    throw error;
  }

  return res.status(201).json({ message: "Doctor registered successfully" });
}

async function loginDoctor(req, res) {
  const { username, password } = req.body || {};

  if (typeof username !== "string" || !username.trim() ||
      typeof password !== "string" || !password.trim() ||
      Buffer.byteLength(password, "utf8") > 72) {
    return res.status(400).json({ message: "Enter a valid username and password" });
  }

  const doctor = await Doctor.findOne({ username: username.trim() }).select("+password");

  if (!doctor || !(await bcrypt.compare(password, doctor.password))) {
    return res.status(401).json({ message: "Invalid username or password" });
  }

  const token = jwt.sign(
    { doctorId: doctor._id.toString() },
    process.env.JWT_SECRET,
    { algorithm: "HS256", expiresIn: "1h" }
  );

  return res.json({ message: "Login successful", token });
}

module.exports = { registerDoctor, loginDoctor };
