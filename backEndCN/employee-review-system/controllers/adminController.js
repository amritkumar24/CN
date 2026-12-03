const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");

const User = require("../models/User");
const PerformanceReview = require("../models/PerformanceReview");

const { readAccount, accountError } = require("./authController");

// Show an error when an employee or review cannot be found.
function unavailable(res, item) {
  return res.status(404).render("error", {
    title: item + " unavailable",
    error: "This " + item.toLowerCase() + " could not be found."
  });
}

// Save a success message and redirect to another page.
function reportSuccess(req, res, location, text) {
  req.session.message = {
    type: "success",
    text: text
  };

  return res.redirect(location);
}

// Find an active employee by ID.
function findEmployee(id) {
  if (!mongoose.isObjectIdOrHexString(id)) {
    return null;
  }

  return User.findOne({
    _id: id,
    active: true
  });
}

// Find a performance review by ID.
function findReview(id) {
  if (!mongoose.isObjectIdOrHexString(id)) {
    return null;
  }

  return PerformanceReview.findById(id);
}

// Get active employees for the review form.
function employeeChoices() {
  return User.find({
    active: true,
    role: "employee"
  })
    .select("name email")
    .sort({ name: 1 });
}

// Show the admin dashboard with employee and review counts.
async function dashboard(req, res) {
  const employeeCount = await User.countDocuments({
    active: true,
    role: "employee"
  });

  const reviewCount = await PerformanceReview.countDocuments();

  res.render("admin/dashboard", {
    title: "Admin Dashboard",
    employeeCount: employeeCount,
    reviewCount: reviewCount
  });
}

// Show all active accounts.
async function listEmployees(req, res) {
  const employees = await User.find({
    active: true
  }).sort({
    name: 1,
    email: 1
  });

  res.render("admin/employees", {
    title: "Employees",
    employees: employees
  });
}

// Show the add or edit employee form.
function employeeForm(res, employee, account = {}, error = "") {
  let title = "Add Employee";
  let statusCode = 200;

  if (employee) {
    title = "Edit Employee";
  }

  if (error) {
    statusCode = 400;
  }

  return res.status(statusCode).render("admin/employeeForm", {
    title: title,
    employee: employee,
    account: account,
    error: error
  });
}

// Open the add employee form.
function newEmployee(req, res) {
  return employeeForm(res, null);
}

// Create a new employee account.
async function createEmployee(req, res) {
  const account = readAccount(req.body);
  const error = accountError(account, true);

  if (error) {
    return employeeForm(res, null, account, error);
  }

  try {
    // Hash the password before saving it.
    const hashedPassword = await bcrypt.hash(account.password, 12);

    await User.create({
      name: account.name,
      email: account.email,
      password: hashedPassword,
      role: "employee"
    });
  } catch (err) {
    // MongoDB uses error code 11000 for a duplicate value.
    if (err.code !== 11000) {
      throw err;
    }

    return employeeForm(
      res,
      null,
      account,
      "An account already uses that email address."
    );
  }

  return reportSuccess(
    req,
    res,
    "/admin/employees",
    "Employee added."
  );
}

// Open the edit form for an employee.
async function editEmployee(req, res) {
  const employee = await findEmployee(req.params.id);

  if (!employee) {
    return unavailable(res, "Employee");
  }

  return employeeForm(res, employee, employee);
}

// Update an employee's details or promote them to admin.
async function updateEmployee(req, res) {
  const employee = await findEmployee(req.params.id);

  if (!employee) {
    return unavailable(res, "Employee");
  }

  const account = readAccount(req.body);
  const error = accountError(account, false);

  if (error) {
    return employeeForm(res, employee, account, error);
  }

  const changes = {
    name: account.name,
    email: account.email
  };

  const promote =
    employee.role === "employee" && req.body.role === "admin";

  if (promote) {
    changes.role = "admin";
  }

  try {
    const result = await User.updateOne(
      {
        _id: employee.id,
        active: true
      },
      {
        $set: changes
      },
      {
        runValidators: true
      }
    );

    if (!result.matchedCount) {
      return unavailable(res, "Employee");
    }
  } catch (err) {
    if (err.code !== 11000) {
      throw err;
    }

    return employeeForm(
      res,
      employee,
      account,
      "An account already uses that email address."
    );
  }

  let message = "Employee updated.";

  if (promote) {
    message = "Employee promoted to Admin.";
  }

  return reportSuccess(req, res, "/admin/employees", message);
}

// Remove an employee from the active employee list.
async function removeEmployee(req, res) {
  const employee = await findEmployee(req.params.id);

  if (!employee) {
    return unavailable(res, "Employee");
  }

  if (employee.role === "admin") {
    return res.status(400).render("error", {
      title: "Admin account",
      error: "Only employee accounts can be removed."
    });
  }

  // Mark the account as inactive so existing review history is kept.
  const result = await User.updateOne(
    {
      _id: employee.id,
      active: true,
      role: "employee"
    },
    {
      $set: { active: false }
    }
  );

  if (!result.matchedCount) {
    return unavailable(res, "Employee");
  }

  return reportSuccess(
    req,
    res,
    "/admin/employees",
    "Employee removed."
  );
}

// Show all performance reviews.
async function listReviews(req, res) {
  const reviews = await PerformanceReview.find()
    .sort({ createdAt: -1 })
    .populate(
      "employee assignedEmployees feedback.reviewer",
      "name active"
    );

  res.render("admin/reviews", {
    title: "Performance Reviews",
    reviews: reviews
  });
}

// Show the create or edit review form.
async function reviewForm(res, review, values = {}, error = "") {
  const employees = await employeeChoices();

  let title = "Create Performance Review";
  let statusCode = 200;

  if (review) {
    title = "Edit Performance Review";
  }

  if (error) {
    statusCode = 400;
  }

  return res.status(statusCode).render("admin/reviewForm", {
    title: title,
    review: review,
    values: values,
    employees: employees,
    error: error
  });
}

// Read the review fields from the submitted form.
function readReview(body) {
  let employee = "";
  let title = "";
  let description = "";

  if (typeof body.employee === "string") {
    employee = body.employee;
  }

  if (typeof body.title === "string") {
    title = body.title.trim();
  }

  if (typeof body.description === "string") {
    description = body.description.trim();
  }

  return {
    employee: employee,
    title: title,
    description: description
  };
}

// Check the review title and description.
function reviewError(values) {
  if (!values.title || values.title.length > 100) {
    return "Enter a title between 1 and 100 characters.";
  }

  if (!values.description || values.description.length > 2000) {
    return "Enter a description between 1 and 2,000 characters.";
  }

  return "";
}

// Check that the person being reviewed is an active employee.
async function validSubject(id) {
  if (!mongoose.isObjectIdOrHexString(id)) {
    return false;
  }

  return await User.exists({
    _id: id,
    role: "employee",
    active: true
  });
}

// Open the create review form.
function newReview(req, res) {
  return reviewForm(res, null);
}

// Create a new performance review.
async function createReview(req, res) {
  const values = readReview(req.body);
  const error = reviewError(values);

  if (error) {
    return reviewForm(res, null, values, error);
  }

  const employeeExists = await validSubject(values.employee);

  if (!employeeExists) {
    return reviewForm(
      res,
      null,
      values,
      "Select an active employee for this review."
    );
  }

  await PerformanceReview.create(values);

  return reportSuccess(
    req,
    res,
    "/admin/reviews",
    "Performance review created."
  );
}

// Open the edit form for a review.
async function editReview(req, res) {
  const review = await findReview(req.params.id);

  if (!review) {
    return unavailable(res, "Review");
  }

  return reviewForm(res, review, review);
}

// Update an existing performance review.
async function updateReview(req, res) {
  const review = await findReview(req.params.id);

  if (!review) {
    return unavailable(res, "Review");
  }

  const values = readReview(req.body);
  const error = reviewError(values);

  if (error) {
    return reviewForm(res, review, values, error);
  }

  const currentEmployee = String(review.employee);
  const newEmployee = values.employee || currentEmployee;

  if (newEmployee !== currentEmployee) {
    // Keep the review linked to the same person after feedback is submitted.
    if (review.feedback.length > 0) {
      return reviewForm(
        res,
        review,
        values,
        "The employee being reviewed is fixed after feedback is submitted."
      );
    }

    const employeeExists = await validSubject(newEmployee);

    if (!employeeExists) {
      return reviewForm(
        res,
        review,
        values,
        "Select an active employee for this review."
      );
    }

    review.employee = newEmployee;

    // The person being reviewed cannot also be their own reviewer.
    review.assignedEmployees = review.assignedEmployees.filter(
      (id) => !id.equals(newEmployee)
    );
  }

  review.title = values.title;
  review.description = values.description;

  try {
    await review.save();
  } catch (err) {
    // Ask the admin to check the form if the review changed during editing.
    if (err.name !== "VersionError") {
      throw err;
    }

    const latestReview = await findReview(req.params.id);

    return reviewForm(
      res,
      latestReview,
      values,
      "This review changed while you were editing it. Check the form and try again."
    );
  }

  return reportSuccess(
    req,
    res,
    "/admin/reviews",
    "Performance review updated."
  );
}

// Show the form for assigning employees to a review.
async function assignmentForm(res, review, error = "") {
  const subject = await User.findById(review.employee).select("name");

  const employees = await User.find({
    _id: { $ne: review.employee },
    $or: [
      { role: "employee", active: true },
      { _id: { $in: review.assignedEmployees } }
    ]
  })
    .select("name email active role")
    .sort({ name: 1 });

  const assigned = new Set(
    review.assignedEmployees.map((id) => String(id))
  );

  const completed = new Set(
    review.feedback.map((item) => String(item.reviewer))
  );

  let statusCode = 200;

  if (error) {
    statusCode = 400;
  }

  return res.status(statusCode).render("admin/assign", {
    title: "Assign Employees to Review",
    review: review,
    subject: subject,
    employees: employees,
    error: error,
    assigned: assigned,
    completed: completed
  });
}

// Open the assignment form.
async function showAssignments(req, res) {
  const review = await findReview(req.params.id);

  if (!review) {
    return unavailable(res, "Review");
  }

  return assignmentForm(res, review);
}

// Save the employees assigned to provide feedback.
async function saveAssignments(req, res) {
  const review = await findReview(req.params.id);

  if (!review) {
    return unavailable(res, "Review");
  }

  const submitted = [req.body.reviewers || []].flat();

  // Check that each selected ID is valid and is not the review subject.
  const invalidSelection = submitted.some((id) => {
    return (
      !mongoose.isObjectIdOrHexString(id) ||
      review.employee.equals(id)
    );
  });

  if (invalidSelection) {
    return assignmentForm(
      res,
      review,
      "Select employees other than the person being reviewed."
    );
  }

  // Remove duplicate IDs and use lowercase for consistent comparison.
  const selected = [
    ...new Set(submitted.map((id) => id.toLowerCase()))
  ];

  // Keep reviewers who have already submitted feedback.
  const completed = review.feedback.map((item) => {
    return String(item.reviewer);
  });

  const existing = new Set([
    ...review.assignedEmployees.map((id) => String(id)),
    ...completed
  ]);

  const newIds = selected.filter((id) => {
    return !existing.has(id);
  });

  // Check that newly selected reviewers are active employees.
  const available = await User.countDocuments({
    _id: { $in: newIds },
    active: true,
    role: "employee"
  });

  if (available !== newIds.length) {
    return assignmentForm(
      res,
      review,
      "Select available employees from the list."
    );
  }

  review.assignedEmployees = [
    ...new Set([...selected, ...completed])
  ];

  try {
    await review.save();
  } catch (err) {
    if (err.name !== "VersionError") {
      throw err;
    }

    const latestReview = await findReview(req.params.id);

    return assignmentForm(
      res,
      latestReview,
      "This review changed while you were editing it. Check the list and try again."
    );
  }

  return reportSuccess(
    req,
    res,
    "/admin/reviews",
    "Review assignments saved."
  );
}

module.exports = {
  dashboard,
  listEmployees,
  newEmployee,
  createEmployee,
  editEmployee,
  updateEmployee,
  removeEmployee,
  listReviews,
  newReview,
  createReview,
  editReview,
  updateReview,
  showAssignments,
  saveAssignments
};