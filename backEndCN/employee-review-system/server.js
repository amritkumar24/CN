// Load the environment variables from the .env file.
require("dotenv").config({ quiet: true });

const mongoose = require("mongoose");
const createApp = require("./app");

const User = require("./models/User");
const PerformanceReview = require("./models/PerformanceReview");

// Connect to MongoDB and start the server.
async function start() {
  const mongoURI = process.env.MONGODB_URI;
  const sessionSecret = process.env.SESSION_SECRET;
  const port = process.env.PORT || "3000";

  // Check the required environment variables.
  if (!mongoURI || !sessionSecret || sessionSecret.length < 32) {
    throw new Error(
      "Set MONGODB_URI and a SESSION_SECRET of at least 32 characters in .env."
    );
  }

  // Connect to MongoDB.
  await mongoose.connect(mongoURI, {
    serverSelectionTimeoutMS: 5000
  });

  // Prepare both models before accepting requests.
  await Promise.all([
    User.init(),
    PerformanceReview.init()
  ]);

  const app = createApp(sessionSecret);

  // Start the application on the local computer.
  const server = app.listen(Number(port), "127.0.0.1", () => {
    console.log(
      "Employee Review System is running at http://127.0.0.1:" + port
    );
  });

  server.on("error", (err) => {
    console.error("Could not start the web server.", err.code || err.name);
    process.exit(1);
  });
}

// Show an error if the application cannot start.
start().catch((err) => {
  if (err.message.startsWith("Set MONGODB_URI")) {
    console.error(err.message);
  } else {
    console.error(
      "Could not connect to or initialize MongoDB. Check MONGODB_URI and start MongoDB.",
      err.name
    );
  }

  process.exit(1);
});