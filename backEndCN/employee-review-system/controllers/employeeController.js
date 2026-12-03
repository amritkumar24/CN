const mongoose = require("mongoose");
const PerformanceReview = require("../models/PerformanceReview");

// Find reviews assigned to the employee.
// An employee cannot review their own performance.
function assignedFilter(userId) {
  return {
    assignedEmployees: userId,
    employee: { $ne: userId }
  };
}

// Find one review assigned to the logged-in employee.
function findAssignedReview(req) {
  const reviewId = req.params.id;

  if (!mongoose.isObjectIdOrHexString(reviewId)) {
    return null;
  }

  return PerformanceReview.findOne({
    _id: reviewId,
    ...assignedFilter(req.user.id)
  }).populate("employee", "name");
}

// Find feedback submitted by the logged-in employee.
function ownFeedback(review, userId) {
  return review.feedback.find((item) => {
    return item.reviewer.equals(userId);
  });
}

// Show an error if the review is unavailable.
function unavailable(res) {
  return res.status(404).render("error", {
    title: "Review unavailable",
    error: "This review could not be found among your assignments."
  });
}

// Show the review and feedback form.
function feedbackForm(res, review, userId, text = "", error = "") {
  let statusCode = 200;

  if (error) {
    statusCode = 400;
  }

  const feedback = ownFeedback(review, userId);

  return res.status(statusCode).render("employee/feedback", {
    title: "Review Feedback",
    review: review,
    feedback: feedback,
    text: text,
    error: error
  });
}

// Show the number of pending and completed reviews.
async function dashboard(req, res) {
  const assigned = assignedFilter(req.user.id);

  const [total, completed] = await Promise.all([
    PerformanceReview.countDocuments(assigned),
    PerformanceReview.countDocuments({
      ...assigned,
      "feedback.reviewer": req.user.id
    })
  ]);

  const pending = total - completed;

  res.render("employee/dashboard", {
    title: "Employee Dashboard",
    pending: pending,
    completed: completed
  });
}

// Show all reviews assigned to the logged-in employee.
async function listReviews(req, res) {
  const reviews = await PerformanceReview.find(
    assignedFilter(req.user.id)
  )
    .populate("employee", "name")
    .sort({ createdAt: -1 });

  // Check whether the employee has submitted feedback for each review.
  const assignments = reviews.map((review) => {
    const feedback = ownFeedback(review, req.user.id);

    return {
      review: review,
      completed: Boolean(feedback)
    };
  });

  res.render("employee/reviews", {
    title: "Assigned Reviews",
    assignments: assignments
  });
}

// Open an assigned review.
async function showReview(req, res) {
  const review = await findAssignedReview(req);

  if (!review) {
    return unavailable(res);
  }

  return feedbackForm(res, review, req.user.id);
}

// Save feedback for an assigned review.
async function submitFeedback(req, res) {
  const review = await findAssignedReview(req);

  if (!review) {
    return unavailable(res);
  }

  let text = "";

  if (typeof req.body.feedback === "string") {
    text = req.body.feedback.trim();
  }

  if (!text || text.length > 2000) {
    return feedbackForm(
      res,
      review,
      req.user.id,
      text,
      "Enter feedback between 1 and 2,000 characters."
    );
  }

  // Check the assignment and prevent duplicate submissions while saving.
  const result = await PerformanceReview.updateOne(
    {
      _id: review.id,
      ...assignedFilter(req.user.id),
      "feedback.reviewer": { $ne: req.user.id }
    },
    {
      $push: {
        feedback: {
          reviewer: req.user.id,
          text: text
        }
      },
      $inc: { __v: 1 }
    },
    {
      runValidators: true
    }
  );

  if (!result.matchedCount) {
    const currentReview = await findAssignedReview(req);

    if (!currentReview) {
      return unavailable(res);
    }

    return res.status(409).render("error", {
      title: "Feedback already submitted",
      error: "Your feedback for this review has already been saved."
    });
  }

  req.session.message = {
    type: "success",
    text: "Feedback submitted."
  };

  return res.redirect("/employee/reviews");
}

module.exports = {
  dashboard,
  listReviews,
  showReview,
  submitFeedback
};