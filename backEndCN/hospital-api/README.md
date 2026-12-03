# Hospital API

Hospital API is a small REST API for doctors who handle COVID-19 testing and follow-up. A doctor can register, log in, find or register a patient by phone number, and save a report after each visit. Doctors can view a patient's report history or find reports across patients by status.

## Technologies

Node.js, Express 5, MongoDB, Mongoose, bcryptjs, JSON Web Tokens (JWT), and dotenv. The code uses JavaScript with CommonJS (`require` and `module.exports`).

## Folder structure

| File | What it does |
| --- | --- |
| `server.js` | Starts the Express server, connects the routes, and handles errors. |
| `config/db.js` | Connects to MongoDB. |
| `models/Doctor.js` | Stores doctor usernames and password hashes. |
| `models/Patient.js` | Stores patient details and keeps phone numbers unique. |
| `models/Report.js` | Stores reports, sets the date, and defines the allowed statuses. |
| `controllers/doctorController.js` | Handles doctor registration and login. |
| `controllers/patientController.js` | Finds or registers a patient by phone number. |
| `controllers/reportController.js` | Creates reports and reads report lists. |
| `routes/doctorRoutes.js` | Defines the two doctor endpoints. |
| `routes/patientRoutes.js` | Defines patient registration and the two patient report endpoints. |
| `routes/reportRoutes.js` | Defines the status filter endpoint. |
| `middleware/authMiddleware.js` | Verifies the JWT and reads the doctor ID from it. |
| `.env.example` | Shows the environment variables to set in your local `.env`. |
| `.gitignore` | Keeps installed packages and local secrets out of Git. |
| `package.json` | Lists the dependencies and the start command. |
| `package-lock.json` | Records the package versions used by the project. |
| `README.md` | Describes how to set up and test the API. |

## Local setup

1. Install Node.js 22 or newer (including npm), MongoDB Community Server, and Postman.
2. Start MongoDB. On Windows, if you installed it as a service, open **Services**, find **MongoDB Server**, and start it if it is stopped. Otherwise, start `mongod` from a terminal with `--dbpath` pointing to an existing data folder and leave that terminal open. The default port is `27017`. See the [MongoDB Windows instructions](https://www.mongodb.com/docs/manual/administration/run-mongodb-windows/).
3. Open a terminal in the `hospital-api` folder and install the packages.

   ```sh
   npm ci
   ```

4. Copy `.env.example` to `.env`. In PowerShell, use `Copy-Item .env.example .env`. On macOS or Linux, use `cp .env.example .env`. Run this command to generate a random secret.

   ```sh
   node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
   ```

   Paste the output after `JWT_SECRET=` in `.env`. Keep that value private. The example already sets the port and local database address.

   ```dotenv
   PORT=3000
   MONGODB_URI=mongodb://127.0.0.1:27017/hospital_api
   JWT_SECRET=
   ```

5. Start the API.

   ```sh
   npm start
   ```

   The terminal should show `Connected to MongoDB` followed by `Hospital API is running at http://127.0.0.1:3000`. The API listens on your own computer. Use sample data for the assignment.

## API endpoints

| Method | Path | JWT required | Success |
| --- | --- | --- | --- |
| POST | `/doctors/register` | No | `201` with a message |
| POST | `/doctors/login` | No | `200` with a message and token |
| POST | `/patients/register` | Yes | `201` for a new patient or `200` for an existing patient |
| POST | `/patients/:id/create_report` | Yes | `201` with the new report |
| GET | `/patients/:id/all_reports` | Yes | `200` with an array ordered from oldest to newest |
| GET | `/reports/:status` | Yes | `200` with an array of matching reports |

The four exact status values are `Negative`, `Travelled-Quarantine`, `Symptoms-Quarantine`, and `Positive-Admit`. Reports have a date set by the server and returned in UTC.

## Test the API in Postman

For POST requests, choose **Body → raw → JSON** and paste the example body. The GET requests have no body. Use `http://127.0.0.1:3000` before each path below.

### 1. Register a doctor

Send `POST /doctors/register` with the sample credentials below. The password needs at least eight characters and can be up to 72 bytes. The username is case-sensitive.

```json
{
  "username": "doctor_rahul",
  "password": "SampleDoctor123"
}
```

A successful registration returns `201 Created`.

```json
{
  "message": "Doctor registered successfully"
}
```

Send the same request again to check for `409 Conflict`.

### 2. Log in and copy the token

Send `POST /doctors/login` with the same body. A successful login returns `200 OK`.

```json
{
  "message": "Login successful",
  "token": "your_jwt_here"
}
```

For every remaining request, choose **Authorization → Bearer Token** and paste the token value. Postman will send this header.

```http
Authorization: Bearer your_jwt_here
```

The token expires after one hour. Log in again for a new token. Try a wrong password to check for `401 Unauthorized`.

### 3. Register a patient and check for duplicates

Send `POST /patients/register` with this body. A new patient needs a name, a phone number as a string containing 7 to 15 digits, a whole-number age of zero or more, and a gender.

```json
{
  "name": "Rahul",
  "phone": "9876543210",
  "age": 25,
  "gender": "Male"
}
```

A new patient returns `201 Created`.

```json
{
  "message": "Patient registered successfully",
  "patient": {
    "_id": "67b6043ceaa8a7f60320a102",
    "name": "Rahul",
    "phone": "9876543210",
    "age": 25,
    "gender": "Male"
  }
}
```

Copy the actual `patient._id` from Postman. Send the request again with just `{"phone":"9876543210"}`. Expect `200 OK`, the message `Patient already registered`, and the same patient ID and details.

### 4. Create a report

Replace `:id` with the patient ID and send `POST /patients/:id/create_report`.

```json
{
  "status": "Negative"
}
```

The server uses the doctor ID from the verified token and saves the current date. Expect `201 Created`.

```json
{
  "message": "Report created successfully",
  "report": {
    "_id": "67b6043ceaa8a7f60320a103",
    "patient": "67b6043ceaa8a7f60320a102",
    "doctor": "67b6043ceaa8a7f60320a101",
    "status": "Negative",
    "date": "2025-02-19T16:25:32.000Z"
  }
}
```

### 5. View the patient's reports

Create another report for the same patient using `Positive-Admit`. Send `GET /patients/:id/all_reports`. Expect `200 OK` and an array of report objects like the `report` above, with the earlier report first. For a newly registered patient with no reports, expect `[]`.

### 6. Filter reports by status

Send `GET /reports/Negative`. Expect `200 OK` and an array containing only `Negative` reports. The patient name and doctor username are included using Mongoose's `populate()`.

```json
[
  {
    "_id": "67b6043ceaa8a7f60320a103",
    "patient": {
      "_id": "67b6043ceaa8a7f60320a102",
      "name": "Rahul"
    },
    "doctor": {
      "_id": "67b6043ceaa8a7f60320a101",
      "username": "doctor_rahul"
    },
    "status": "Negative",
    "date": "2025-02-19T16:25:32.000Z"
  }
]
```

### 7. Check error responses

| What to try | Expected result |
| --- | --- |
| Remove the token from each protected request | `401 Unauthorized` |
| Use an invalid or expired token | `401 Unauthorized` |
| Use `abc` as the patient ID on a report route | `400 Bad Request` |
| Use an unused 24-character hex patient ID | `404 Not Found` |
| Create a report with `{"status":"Unknown"}` or request `GET /reports/Unknown` | `400 Bad Request` |
| Send a new patient with a missing name, a negative age, or an invalid phone | `400 Bad Request` |

Errors are returned as JSON with a `message`. For example, the response for a valid-looking patient ID that is missing from MongoDB is shown below.

```json
{
  "message": "Patient not found"
}
```
