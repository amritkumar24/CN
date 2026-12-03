require("dotenv").config({ quiet: true });

const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");

const User = require("../models/User");
const { readAccount, accountError } = require("../controllers/authController");

// Create the first admin account using details from the .env file.
async function seedAdmin() {
  const mongoURI = process.env.MONGODB_URI;

  if (!mongoURI) {
    throw new Error("Set MONGODB_URI in .env.");
  }

  const account = readAccount({
    name: process.env.ADMIN_NAME,
    email: process.env.ADMIN_EMAIL,
    password: process.env.ADMIN_PASSWORD
  });

  // Check the admin details before connecting to the database.
  const error = accountError(account, true);

  if (error) {
    throw new Error(
      "Check ADMIN_NAME, ADMIN_EMAIL, and ADMIN_PASSWORD in .env. " + error
    );
  }

  // Connect to MongoDB and prepare the User model.
  await mongoose.connect(mongoURI, {
    serverSelectionTimeoutMS: 5000
  });

  await User.init();

  // Stop if an active admin account already exists.
  const existingAdmin = await User.exists({
    role: "admin",
    active: true
  });

  if (existingAdmin) {
    console.log("An admin account already exists.");
    return;
  }

  // Check whether the email is already being used.
  const existingEmail = await User.exists({
    email: account.email,
    active: true
  });

  if (existingEmail) {
    throw new Error(
      "ADMIN_EMAIL is already in use. Choose an unused email for the first admin."
    );
  }

  // Hash the password before saving the admin account.
  const hashedPassword = await bcrypt.hash(account.password, 12);

  await User.create({
    name: account.name,
    email: account.email,
    password: hashedPassword,
    role: "admin"
  });

  console.log("First admin account created.");
}

seedAdmin()
  .catch((err) => {
    let message = "Check your MongoDB connection and admin settings.";

    if (err.name === "Error") {
      message = err.message;
    }

    console.error("Could not create the first admin. " + message);
    process.exitCode = 1;
  })
  .finally(() => {
    // Close the database connection when the script finishes.
    return mongoose.disconnect();
  });
