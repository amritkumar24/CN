# Employee Review System

A simple web application for assigning employee performance reviews and collecting feedback. Admins manage employees and reviews. Employees can submit feedback for reviews assigned to them.

## Features

- One login page for admins and employees.
- Employee registration and logout.
- Separate dashboards for admins and employees.
- Admins can add, view, edit, remove, and promote employees.
- Admins can create and edit performance reviews.
- Admins can assign employees to provide feedback.
- Employees can see pending and completed reviews.
- Each assigned employee can submit feedback once per review.
- Reviews and feedback are stored in MongoDB.

## Technology Stack

- Node.js
- Express.js
- MongoDB and Mongoose
- EJS and HTML
- Plain CSS
- express-session
- bcryptjs
- dotenv
- CommonJS modules

## Folder Structure

```text
employee-review-system/
├── app.js
├── server.js
├── package.json
├── package-lock.json
├── .env.example
├── .gitignore
├── README.md
├── controllers/
│   ├── adminController.js
│   ├── authController.js
│   └── employeeController.js
├── middleware/
│   └── auth.js
├── models/
│   ├── PerformanceReview.js
│   └── User.js
├── public/
│   └── css/
│       └── style.css
├── routes/
│   ├── adminRoutes.js
│   └── employeeRoutes.js
├── scripts/
│   └── seedAdmin.js
└── views/
    ├── error.ejs
    ├── admin/
    │   ├── assign.ejs
    │   ├── dashboard.ejs
    │   ├── employeeForm.ejs
    │   ├── employees.ejs
    │   ├── reviewForm.ejs
    │   └── reviews.ejs
    ├── auth/
    │   └── form.ejs
    ├── employee/
    │   ├── dashboard.ejs
    │   ├── feedback.ejs
    │   └── reviews.ejs
    └── partials/
        ├── footer.ejs
        ├── header.ejs
        ├── messages.ejs
        └── token.ejs
```

## Installation

1. Install Node.js 22 or newer.
2. Install and start MongoDB Community Server, or use MongoDB Atlas.
3. Open the `employee-review-system` folder in VS Code.
4. Open the terminal and install the packages:

   ```bash
   npm ci
   ```

5. Create a `.env` file by copying `.env.example`.

   In PowerShell:

   ```powershell
   Copy-Item .env.example .env
   ```

   In Bash:

   ```bash
   cp .env.example .env
   ```

6. Open `.env` and fill in the required values.

## Environment Variables

| Variable | Description |
| --- | --- |
| `MONGODB_URI` | Your MongoDB connection string. |
| `SESSION_SECRET` | A random string of at least 32 characters used for sessions. |
| `PORT` | The local port. The default is `3000`. |
| `ADMIN_NAME` | The name of the first admin. |
| `ADMIN_EMAIL` | An unused email address for the first admin. |
| `ADMIN_PASSWORD` | The first admin's password. It must have at least 8 characters and at most 72 UTF-8 bytes. |

To generate a session secret, run this command and copy the result into `SESSION_SECRET` in your `.env` file:

```bash
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Keep your `.env` file private and do not upload it to GitHub.

## MongoDB Connection

### Local MongoDB

Start the MongoDB service and use this connection string in `.env`:

```env
MONGODB_URI=mongodb://127.0.0.1:27017/employee_review_system
```

### MongoDB Atlas

Create a database user and add your IP address to the project's IP access list. Copy the connection string from **Connect → Drivers**.

Add the database user's credentials to the connection string. URL-encode any special characters in the password. Add `employee_review_system` after the host and before the query string, then save the URI in `.env`.

## Create the First Admin

Add the first admin's name, email, and password to `.env`. Then run:

```bash
npm run seed:admin
```

The script creates the first admin account. If an active admin already exists, the script leaves it in place.

After the account is created, you can clear the three `ADMIN_*` values from `.env`. Use the same admin email and password to log in.

## Start the Application

Run:

```bash
npm start
```

Open this address in your browser:

```text
http://127.0.0.1:3000
```

Restarting the server signs users out because sessions are stored in memory.

## How to Use the Application

### Admin

1. Log in using an admin account.
2. Open **Employees** to add, view, edit, or remove employees.
3. To promote an employee, edit their account, select **Admin**, and save.
4. Open **Performance Reviews** and create a review for an employee.
5. Select **Assign**, choose the employees who should provide feedback, and save.
6. Open **View details** to see the review description, assigned reviewers, and submitted feedback.

### Employee

1. Register an account or use an account created by an admin.
2. Log in and open **Assigned Reviews**.
3. Open a pending review and submit feedback.
4. The review will show **Completed**. Select **View feedback** to see the submitted response.

Removing an employee disables their account and hides it from the employee list. Their name and feedback remain in existing reviews. Once feedback has been submitted, the review keeps the same employee and completed reviewers.

## Manual Testing

Create or register three employee accounts. Use one as the person being reviewed, one as the reviewer, and one to check access to unassigned reviews.

| Feature | What to check |
| --- | --- |
| Registration and login | Register an employee and log in. Check that the employee dashboard opens. |
| Admin login | Log in with the admin account and check that the admin dashboard opens. |
| Logout | Log out and check that restricted pages require login again. |
| Employee management | As an admin, add, view, edit, and remove an employee. |
| Promotion | Promote an employee to admin and check that the account can access the admin dashboard. |
| Review management | Create, view, and edit a performance review. |
| Assignment | Assign one or more employees to the review. Check that the employee being reviewed cannot be assigned to their own review. |
| Feedback | Log in as an assigned reviewer, submit feedback, and check that the review shows **Completed**. |
| Saved feedback | Check that the reviewer and admin can see the submitted feedback. |
| Access rules | Check that an employee cannot access admin pages or submit feedback for an unassigned review. |
| Duplicate feedback | Check that a reviewer cannot submit feedback twice for the same review. |
