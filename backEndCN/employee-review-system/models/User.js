const mongoose = require("mongoose");

// Store the account details for employees and admins.
const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 80
  },
  email: {
    type: String,
    required: true,
    trim: true,
    lowercase: true,
    maxlength: 254
  },
  password: {
    type: String,
    required: true,
    select: false
  },
  role: {
    type: String,
    enum: ["employee", "admin"],
    default: "employee"
  },
  active: {
    type: Boolean,
    default: true
  }
});

// Active accounts must have unique email addresses.
// Removed accounts remain available in review history.
userSchema.index(
  { email: 1 },
  {
    unique: true,
    partialFilterExpression: { active: true }
  }
);

module.exports = mongoose.model("User", userSchema);