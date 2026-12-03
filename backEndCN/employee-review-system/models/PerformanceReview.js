const mongoose = require("mongoose");

// Store feedback submitted by one reviewer.
const feedbackSchema = new mongoose.Schema(
  {
    reviewer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    text: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2000
    },
    submittedAt: {
      type: Date,
      default: Date.now
    }
  },
  {
    _id: false
  }
);

// Store the review, assigned employees, and their feedback.
const reviewSchema = new mongoose.Schema(
  {
    employee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2000
    },
    assignedEmployees: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
      }
    ],
    feedback: [feedbackSchema],
    createdAt: {
      type: Date,
      default: Date.now
    }
  },
  {
    // Detect changes made while another user is editing the same review.
    optimisticConcurrency: true
  }
);

// Help MongoDB find reviews assigned to an employee.
reviewSchema.index({ assignedEmployees: 1 });

module.exports = mongoose.model("PerformanceReview", reviewSchema);