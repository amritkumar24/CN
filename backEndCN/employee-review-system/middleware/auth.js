const { randomBytes } = require("node:crypto");
const User = require("../models/User");

// Load the logged-in user's current account.
async function loadUser(req, res, next) {
  let user = null;

  if (req.session.userId) {
    user = await User.findOne({
      _id: req.session.userId,
      active: true
    });
  }

  // Remove the session's user ID if the account is unavailable.
  if (req.session.userId && !user) {
    delete req.session.userId;
  }

  // Make the user available to routes and EJS pages.
  req.user = user;
  res.locals.user = user;

  // Create a token to protect submitted forms.
  if (!req.session.formToken) {
    req.session.formToken = randomBytes(32).toString("hex");
  }

  res.locals.formToken = req.session.formToken;

  // Show a saved message once, then remove it from the session.
  res.locals.message = req.session.message;

  if (req.session.message) {
    delete req.session.message;
  }

  next();
}

// Check the form token before accepting a POST request.
function verifyForm(req, res, next) {
  if (req.method === "POST") {
    const submittedToken = req.body?._csrf;
    const sessionToken = req.session.formToken;

    if (submittedToken !== sessionToken) {
      return res.status(403).render("error", {
        title: "Form expired",
        error: "Go back, refresh the page, and try again."
      });
    }
  }

  next();
}

// Send users to the login page if they are not logged in.
function requireLogin(req, res, next) {
  if (!req.user) {
    return res.redirect("/login");
  }

  next();
}

// Allow only admins to continue to admin pages.
function requireAdmin(req, res, next) {
  if (req.user.role !== "admin") {
    return res.status(403).render("error", {
      title: "Access denied",
      error: "This page is only available to admins."
    });
  }

  next();
}

module.exports = {
  loadUser,
  verifyForm,
  requireLogin,
  requireAdmin
};
