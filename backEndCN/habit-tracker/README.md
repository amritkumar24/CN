# Habit Tracker

Habit Tracker is a simple web app for adding habits and tracking them every day. It uses MongoDB to save habits and their statuses.

## Features

- Add multiple habits.
- View all habits on the home page.
- See today and the previous six days for each habit.
- Set a day's status to Done, Not Done, or None.
- Change the status of any day shown.
- Keep habit history saved in MongoDB.

## Technologies Used

- Node.js
- Express.js
- EJS
- MongoDB
- Mongoose
- HTML
- CSS

## Folder Structure


habit-tracker/
├── config/
│   └── db.js
├── controllers/
│   └── habitController.js
├── models/
│   └── Habit.js
├── routes/
│   └── habitRoutes.js
├── views/
│   ├── partials/
│   │   ├── header.ejs
│   │   └── footer.ejs
│   ├── index.ejs
│   ├── addHabit.ejs
│   └── habitDetails.ejs
├── public/
│   └── css/
│       └── style.css
├── .env
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
├── server.js
└── README.md


## Installation

1. Install Node.js 22.9 or newer and MongoDB Community Server.
2. Extract the project and open the `habit-tracker` folder in a terminal.
3. Install the project dependencies.

   
   npm install
   

4. Start the MongoDB service on your computer.

## Environment Setup

The project ZIP includes an `.env` file with these local settings:

MONGO_URI=mongodb://127.0.0.1:27017/habit_tracker
PORT=3000


- `MONGO_URI` tells the app which MongoDB database to use.
- `PORT` sets the port for the app.

If you cloned the project from Git, copy `.env.example` to a new file named `.env`.

If you use MongoDB Atlas, put your connection string in `.env`. Keep your database username and password private.

The app uses the server's local timezone to decide which day is today. You can set `TZ=Asia/Kolkata` in `.env` if you want it to use India time.

## Run the App

In the project folder, run:


npm start

Open [http://localhost:3000](http://localhost:3000) in your browser. If you changed the port, use your chosen port in the URL.

## How to Use

1. Click **Add Habit**.
2. Enter a habit name and click **Add Habit** again.
3. Click **View 7 days** beside the habit.
4. Choose a status for a day and click **Save**.
5. Refresh the page to see your saved statuses.
