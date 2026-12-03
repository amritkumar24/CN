const path = require("node:path");
const express = require("express");
const session = require("express-session");

const authController = require("./controllers/authController");
const {
  loadUser,
  verifyForm,
  requireLogin,
  requireAdmin
} = require("./middleware/auth");

const adminRoutes = require("./routes/adminRoutes");
const employeeRoutes = require("./routes/employeeRoutes");

function createApp(sessionSecret) {
  const app = express();

  // Set up EJS and the views folder.
  app.disable("x-powered-by");
  app.set("view engine", "ejs");
  app.set("views", path.join(__dirname, "views"));

  // Serve CSS files and read data submitted through forms.
  app.use(express.static(path.join(__dirname, "public")));

  app.use(
    express.urlencoded({
      extended: false,
      limit: "32kb",
      parameterLimit: 1000
    })
  );

  // Set up login sessions.
  app.use(
    session({
      name: "employee_review_session",
      secret: sessionSecret,
      resave: false,
      saveUninitialized: false,
      cookie: {
        httpOnly: true,
        sameSite: "lax",
        maxAge: 4 * 60 * 60 * 1000
      }
    })
  );

  // Prevent pages from being stored in the browser cache.
  app.use((req, res, next) => {
    res.set("Cache-Control", "no-store");
    next();
  });

  // Load the current user and check submitted form tokens.
  app.use(loadUser, verifyForm);

  // Send users to the correct dashboard.
  app.get("/", (req, res) => {
    if (!req.user) {
      return res.redirect("/login");
    }

    if (req.user.role === "admin") {
      return res.redirect("/admin");
    }

    return res.redirect("/employee");
  });

  // Login, registration, and logout routes.
  app.get("/login", authController.showLogin);
  app.post("/login", authController.login);

  app.get("/register", authController.showRegister);
  app.post("/register", authController.register);

  app.post("/logout", requireLogin, authController.logout);

  // Protect admin routes and employee routes.
  app.use("/admin", requireLogin, requireAdmin, adminRoutes);
  app.use("/employee", requireLogin, employeeRoutes);

  // Show an error when a page does not exist.
  app.use((req, res) => {
    res.status(404).render("error", {
      title: "Page unavailable",
      error: "This page could not be found."
    });
  });

  // Handle errors that occur while processing a request.
  app.use((err, req, res, next) => {
    if (res.headersSent) {
      return next(err);
    }

    let status = 500;

    if (err.status === 413) {
      status = 413;
    } else if (err.status === 400) {
      status = 400;
    }

    if (status === 500) {
      console.error(err);
    }

    let errorMessage = "The request could not be processed. Please try again.";

    if (status === 413) {
      errorMessage = "The submitted form is too large.";
    }

    res.status(status).render("error", {
      user: res.locals.user || null,
      title: "Something went wrong",
      error: errorMessage
    });
  });

  return app;
}

module.exports = createApp;