const express = require("express");
const path = require("node:path");
const connectDB = require("./config/db");
const habitRoutes = require("./routes/habitRoutes");

const app = express();
const port = process.env.PORT || 3000;

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.static(path.join(__dirname, "public")));
app.use(express.urlencoded({ extended: false }));

app.use("/", habitRoutes);

app.use((req, res) => {
    res.status(404).send("Page not found.");
});

// Express sends rejected async route handlers here.
app.use((error, req, res, next) => {
    if (res.headersSent) {
        return next(error);
    }

    if (error.status >= 400 && error.status < 500) {
        return res.status(error.status).send("Could not read that request.");
    }

    console.error("Request failed:", error.message);
    res.status(500).send("Something went wrong. Please try again.");
});

async function startServer() {
    try {
        await connectDB();
        app.listen(port, () => {
            console.log(`Habit Tracker is running on http://localhost:${port}`);
        });
    } catch (error) {
        console.error("Could not connect to MongoDB:", error.message);
        process.exitCode = 1;
    }
}

startServer();
