const mongoose = require("mongoose");

// Connect the application to MongoDB
async function connectDB() {
    // Check if the MongoDB connection string is available
    if (!process.env.MONGO_URI) {
        throw new Error("Please add MONGO_URI to your .env file.");
    }

    // Connect to MongoDB and wait up to 5 seconds
    await mongoose.connect(process.env.MONGO_URI, {
        serverSelectionTimeoutMS: 5000
    });

    console.log("Connected to MongoDB.");
}

// Export the function so it can be used in server.js
module.exports = connectDB;
