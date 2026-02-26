const express = require("express");
const router = express.Router();
const bcrypt = require("bcrypt");

const User = require("../models/user.js");




// Sign-up route
router.get("/sign-up", (req, res) => {
    res.render("auth/sign-up.ejs");
});

// Sign-up form submission route
router.post("/sign-up", async (req, res) => {
    // Check if the username already exists in the database
    const userInDatabase = await User.findOne({ username: req.body.username });
    if (userInDatabase) {
        res.send("Username already exists. Please choose a different username.");
    }
    // Check if the password and confirm password fields match
    if (req.body.password !== req.body.confirmPassword) {
        res.send("Passwords do not match. Please try again.");
    }
    // Hash the password before saving it to the database
    const hashedPassword = bcrypt.hashSync(req.body.password, 10);
    req.body.password = hashedPassword;
    // Create the new user in the database
    const user = await User.create(req.body);
    req.session.user = {
        username: userInDatabase.username,
        _id: userInDatabase._id,
    }
    // Save the session and redirect to the home page
    req.session.save(() => {
        res.redirect("/");
    });
    // res.send(`User ${user.username} created successfully!`);
})

// Sign-in route
router.get("/sign-in", (req, res) => {
    res.render("auth/sign-in.ejs");
});

// Sign-in form submission route
router.post("/sign-in", async (req, res) => {
    // Find the user in the database by their username
    const userInDatabase = await User.findOne({ username: req.body.username });
    if (!userInDatabase) {
        return res.send("Invalid username or password. Please try again.");
    }
    // Compare the provided password with the hashed password in the database
    const validPassword = bcrypt.compareSync(
        req.body.password,
        userInDatabase.password
    );
    if (!validPassword) {
        return res.send("Invalid username or password. Please try again.");
    }
    // If the username and password are valid, create a session for the user
    req.session.user = {
        username: userInDatabase.username,
        _id: userInDatabase._id,
    }
    // Save the session and redirect to the home page
    req.session.save(() => {
        res.redirect("/");
    });
});

// Sign-out route
router.get("/sign-out", (req, res) => {
    req.session.destroy(() => {
        res.redirect("/");
    });
    
});


module.exports = router;
