require("dotenv").config({ quiet: true });

const express = require("express");
const connectDB = require("./config/db");
const Doctor = require("./models/Doctor");
const Patient = require("./models/Patient");
const doctorRoutes = require("./routes/doctorRoutes");
const patientRoutes = require("./routes/patientRoutes");
const reportRoutes = require("./routes/reportRoutes");

const app = express();

app.disable("x-powered-by");
app.use(express.json({ limit: "16kb" }));
app.use("/doctors", doctorRoutes);
app.use("/patients", patientRoutes);
app.use("/reports", reportRoutes);

app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

// Express 5 sends errors from async route handlers here.
app.use((error, req, res, next) => {
  if (error.type === "entity.parse.failed" || error instanceof URIError) {
    return res.status(400).json({ message: "Invalid JSON or URL" });
  }
  if (error.status === 413) {
    return res.status(413).json({ message: "Request body is too large" });
  }
  if (error.status === 415) {
    return res.status(415).json({ message: "Unsupported request body encoding" });
  }
  if (error.name === "ValidationError") {
    return res.status(400).json({ message: "Invalid data" });
  }

  console.error("Request failed:", error.name);
  return res.status(500).json({ message: "Something went wrong" });
});

async function start() {
  const port = Number(process.env.PORT || 3000);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("Set PORT to a number from 1 to 65535.");
  }
  if (!process.env.MONGODB_URI || !process.env.JWT_SECRET ||
      process.env.JWT_SECRET.trim().length < 32) {
    throw new Error("Set MONGODB_URI and a JWT_SECRET of at least 32 characters in .env.");
  }

  try {
    await connectDB();
    // Wait for the unique username and phone indexes before accepting requests.
    await Promise.all([Doctor.init(), Patient.init()]);
  } catch {
    throw new Error("Could not connect to MongoDB or prepare its indexes. Check MongoDB and MONGODB_URI.");
  }

  const server = app.listen(port, "127.0.0.1", () => {
    console.log("Hospital API is running at http://127.0.0.1:" + port);
  });
  server.on("error", (error) => {
    console.error("Could not start the server:", error.code || error.name);
    process.exit(1);
  });
}

start().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
