const bcrypt = require("bcryptjs");
const User = require("../models/User");

// Read and clean the account details from the form.
function readAccount(body) {
  let name = "";
  let email = "";
  let password = "";

  if (typeof body.name === "string") {
    name = body.name.trim();
  }

  if (typeof body.email === "string") {
    email = body.email.trim().toLowerCase();
  }

  if (typeof body.password === "string") {
    password = body.password;
  }

  return {
    name: name,
    email: email,
    password: password
  };
}

// Check the account details and return an error message if needed.
function accountError(account, needsPassword) {
  if (!account.name || account.name.length > 80) {
    return "Enter a name between 1 and 80 characters.";
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (account.email.length > 254 || !emailPattern.test(account.email)) {
    return "Enter a valid email address.";
  }

  if (needsPassword) {
    const passwordLength = account.password.length;
    const passwordBytes = Buffer.byteLength(account.password);

    if (passwordLength < 8 || passwordBytes > 72) {
      return "Use a password with at least 8 characters and at most 72 bytes.";
    }
  }

  return "";
}

// Show the login page.
function showLogin(req, res) {
  if (req.user) {
    return res.redirect("/");
  }

  res.render("auth/form", {
    title: "Log in",
    registering: false,
    account: {},
    error: ""
  });
}

// Show the registration page.
function showRegister(req, res) {
  if (req.user) {
    return res.redirect("/");
  }

  res.render("auth/form", {
    title: "Register",
    registering: true,
    account: {},
    error: ""
  });
}

// Register a new employee.
async function register(req, res) {
  if (req.user) {
    return res.redirect("/");
  }

  const account = readAccount(req.body || {});
  let error = accountError(account, true);

  if (!error) {
    try {
      // Hash the password before saving it in the database.
      const hashedPassword = await bcrypt.hash(account.password, 12);

      await User.create({
        name: account.name,
        email: account.email,
        password: hashedPassword,
        role: "employee"
      });

      req.session.message = {
        type: "success",
        text: "Account created. You can now log in."
      };

      return res.redirect("/login");
    } catch (err) {
      // Error code 11000 means the email is already in use.
      if (err.code !== 11000) {
        throw err;
      }

      error = "An account already uses that email address.";
    }
  }

  return res.status(400).render("auth/form", {
    title: "Register",
    registering: true,
    account: account,
    error: error
  });
}

// Check the user's email and password, then log them in.
async function login(req, res, next) {
  if (req.user) {
    return res.redirect("/");
  }

  const account = readAccount(req.body || {});
  let user = null;

  // Check the input length before searching for the user.
  if (
    account.email.length <= 254 &&
    Buffer.byteLength(account.password) <= 72
  ) {
    user = await User.findOne({
      email: account.email,
      active: true
    }).select("+password");
  }

  let passwordMatches = false;

  if (user) {
    passwordMatches = await bcrypt.compare(
      account.password,
      user.password
    );
  }

  if (!user || !passwordMatches) {
    return res.status(401).render("auth/form", {
      title: "Log in",
      registering: false,
      account: account,
      error: "Email or password is incorrect."
    });
  }

  // Create a new session ID after a successful login.
  req.session.regenerate((err) => {
    if (err) {
      return next(err);
    }

    req.session.userId = user.id;

    req.session.save((saveError) => {
      if (saveError) {
        return next(saveError);
      }

      // Send the user to the correct dashboard.
      if (user.role === "admin") {
        return res.redirect("/admin");
      }

      return res.redirect("/employee");
    });
  });
}

// End the session and log the user out.
function logout(req, res, next) {
  req.session.destroy((err) => {
    if (err) {
      return next(err);
    }

    res.clearCookie("employee_review_session");
    return res.redirect("/login");
  });
}

module.exports = {
  showLogin,
  showRegister,
  register,
  login,
  logout,
  readAccount,
  accountError
};