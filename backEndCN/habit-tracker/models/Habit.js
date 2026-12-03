const mongoose = require("mongoose");

// The three statuses a habit can have
const statuses = ["Done", "Not Done", "None"];

// Store the date and status for each tracked day
const historySchema = new mongoose.Schema(
    {
        date: {
            type: String,
            required: true
        },
        status: {
            type: String,
            required: true,
            enum: statuses
        }
    },
    { _id: false }
);

// Store the habit name, creation date, and daily history
const habitSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    history: {
        type: [historySchema],
        default: []
    }
});

// Create the Habit model
const Habit = mongoose.model("Habit", habitSchema);

// Export the model and allowed statuses
module.exports = { Habit, statuses };
