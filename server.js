const dotenv = require("dotenv");
dotenv.config();
const express = require("express");
const app = express();

const mongoose = require("mongoose");
const methodOverride = require("method-override");
const morgan = require("morgan");
const session = require("express-session");
const { MongoStore } = require("connect-mongo");
const isSignedIn = require("./middleware/is-signed-in.js");
const passUserToView = require("./middleware/pass-user-to-view.js");

// Set the port from environment variable or default to 3000
const port = process.env.PORT ? process.env.PORT : "3000";
// Import the auth controller
const authController = require("./controllers/auth.controller.js");

// Connect to MongoDB using the connection string from environment variables
mongoose.connect(process.env.MONGODB_URI);
// Log a message when successfully connected to MongoDB
mongoose.connection.on("connected", () => {
    console.log(`Connected to MongoDB ${mongoose.connection.name}.`);
});

// -------------------------------- MIDDLEWARE ------------------------------
// Middleware to parse URL-encoded data from forms
app.use(express.urlencoded({ extended: false }));
// Middleware for using HTTP verbs such as PUT or DELETE
app.use(methodOverride("_method"));
// Morgan for logging HTTP requests
app.use(morgan('dev'));

// Set EJS as the view engine
// app.set("view engine", "ejs");

// Express session middleware for handling user sessions
app.use(
    session({
        secret: process.env.SESSION_SECRET,
        resave: false,
        saveUninitialized: true,
        store: MongoStore.create({
            mongoUrl: process.env.MONGODB_URI,
        }),
    })
);

// Custom middleware to pass the user information to the views
app.use(passUserToView);

// -------------------------------- ROUTES ------------------------------

// home route
app.get("/", (req, res) => {
    res.render("index.ejs");
});

// VIP lounge route, protected by the isSignedIn middleware
app.get("/vip-lounge", isSignedIn, (req, res) => {
    res.send(`Welcome to the party, ${req.session.user.username}!`);
});

// auth routes
app.use("/auth", authController);


// -------------------------------- LISTENER ------------------------------
// Start the server and listen on the specified port
app.listen(port, () => {
    console.log(`The express app is ready on port ${port}!`);
});
