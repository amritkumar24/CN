const mongoose = require("mongoose");
const { Habit, statuses } = require("../models/Habit");

// Create a list containing today and the previous six days
function getTrackingDays() {
    const today = new Date();
    const days = [];

    // Use UTC to format the dates consistently
    const dayFormat = new Intl.DateTimeFormat("en-US", {
        weekday: "long",
        timeZone: "UTC"
    });

    const dateFormat = new Intl.DateTimeFormat("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        timeZone: "UTC"
    });

    for (let i = 0; i < 7; i++) {
        // Start with the server's local date, then count back using UTC
        const day = new Date(
            Date.UTC(
                today.getFullYear(),
                today.getMonth(),
                today.getDate() - i
            )
        );

        let label = "";

        if (i === 0) {
            label = "Today";
        } else if (i === 1) {
            label = "Yesterday";
        }

        days.push({
            date: day.toISOString().slice(0, 10),
            dateLabel: dateFormat.format(day),
            dayName: dayFormat.format(day),
            label: label
        });
    }

    return days;
}

// Show all habits on the home page
async function showHabits(req, res) {
    const habits = await Habit.find()
        .sort({ createdAt: -1 })
        .select("name");

    res.render("index", {
        title: "Your Habits",
        habits: habits
    });
}

// Show the form for adding a habit
function showAddHabit(req, res) {
    res.render("addHabit", {
        title: "Add a Habit",
        error: ""
    });
}

// Save a new habit
async function createHabit(req, res) {
    let name = "";

    // Read the name only when it is a string
    if (req.body && typeof req.body.name === "string") {
        name = req.body.name.trim();
    }

    // Show an error if the name is empty
    if (!name) {
        return res.status(400).render("addHabit", {
            title: "Add a Habit",
            error: "Please enter a habit name."
        });
    }

    await Habit.create({ name: name });
    res.redirect(303, "/");
}

// Show one habit and its seven-day history
async function showHabitDetails(req, res) {
    const habitId = req.params.id;

    // Check whether the habit ID is valid
    if (!mongoose.isObjectIdOrHexString(habitId)) {
        return res.status(404).send("Habit not found.");
    }

    const habit = await Habit.findById(habitId);

    if (!habit) {
        return res.status(404).send("Habit not found.");
    }

    const days = getTrackingDays();

    // Find the saved status for each day
    for (const day of days) {
        const entry = habit.history.find(function (record) {
            return record.date === day.date;
        });

        if (entry) {
            day.status = entry.status;
        } else {
            day.status = "None";
        }
    }

    res.render("habitDetails", {
        title: habit.name,
        habit: habit,
        days: days,
        statuses: statuses
    });
}

// Save the selected status for one day
async function updateStatus(req, res) {
    const habitId = req.params.id;

    if (!mongoose.isObjectIdOrHexString(habitId)) {
        return res.status(404).send("Habit not found.");
    }

    const formData = req.body || {};
    const date = formData.date;
    const status = formData.status;

    // Accept only the three allowed statuses
    if (!statuses.includes(status)) {
        return res.status(400).send("Choose Done, Not Done, or None.");
    }

    // Check that the date is within the seven-day view
    const days = getTrackingDays();
    const validDay = days.find(function (day) {
        return day.date === date;
    });

    if (!validDay) {
        return res.status(400).send(
            "You can only update today and the previous six days."
        );
    }

    // Add a history entry only if this date is not already saved
    const added = await Habit.updateOne(
        {
            _id: habitId,
            "history.date": { $ne: date }
        },
        {
            $push: {
                history: { date: date, status: status }
            }
        },
        { runValidators: true }
    );

    if (!added.matchedCount) {
        // If the date already exists, update its status
        const updated = await Habit.updateOne(
            {
                _id: habitId,
                "history.date": date
            },
            {
                $set: { "history.$.status": status }
            },
            { runValidators: true }
        );

        if (!updated.matchedCount) {
            return res.status(404).send("Habit not found.");
        }
    }

    res.redirect(303, `/habits/${habitId}`);
}

module.exports = {
    showHabits,
    showAddHabit,
    createHabit,
    showHabitDetails,
    updateStatus
};
