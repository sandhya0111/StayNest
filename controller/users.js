const User = require("../models/user.js");
const Listing = require("../models/listing.js");
const Booking = require("../models/booking.js");
const Review = require("../models/review.js");

module.exports.renderSignup = (req, res) => {
    res.render("users/signup.ejs");
};

module.exports.signup = async (req, res, next) => {
    try {
        let { username, email, password, fullName } = req.body;
        const newuser = new User({
            email,
            username,
            fullName: fullName ? fullName.trim() : "",
        });
        const registered = await User.register(newuser, password);
        req.login(registered, (err) => {
            if (err) {
                return next(err);
            }
            req.flash("success", "Welcome to StayNest! You are logged in.");
            res.redirect("/listings");
        });
    } catch (err) {
        req.flash("error", err.message);
        res.redirect("/signup");
    }
};

module.exports.renderLogin = (req, res) => {
    res.render("users/login.ejs");
};

module.exports.login = async (req, res) => {
    req.flash("success", "Welcome back to StayNest!");
    let redirectUrl = res.locals.redirectUrl || "/listings";
    res.redirect(redirectUrl);
};

module.exports.logout = (req, res, next) => {
    req.logout((err) => {
        if (err) {
            return next(err);
        }
        req.flash("success", "You are logged out now.");
        res.redirect("/listings");
    });
};

module.exports.renderProfile = async (req, res) => {
    const profileUser = await User.findById(req.user._id);
    const [myListings, myBookings, myReviews] = await Promise.all([
        Listing.find({ owner: req.user._id }),
        Booking.find({ user: req.user._id }).populate("listing").sort({ startDate: -1 }),
        Review.find({ author: req.user._id }).sort({ createdAt: -1 }),
    ]);

    res.render("users/profile.ejs", {
        profileUser,
        myListings,
        myBookings,
        myReviews,
    });
};

module.exports.updateProfile = async (req, res) => {
    const { fullName, email, location, phone, bio, avatarPreset } = req.body;
    const userDoc = await User.findById(req.user._id);

    if (!userDoc) {
        req.flash("error", "User not found.");
        return res.redirect("/listings");
    }

    if (typeof fullName === "string") userDoc.fullName = fullName.trim();
    if (typeof email === "string" && email.trim()) userDoc.email = email.trim();
    if (typeof location === "string") userDoc.location = location.trim();
    if (typeof phone === "string") userDoc.phone = phone.trim();
    if (typeof bio === "string") userDoc.bio = bio.trim();

    if (req.file) {
        userDoc.avatar = {
            url: req.file.path,
            filename: req.file.filename,
        };
    } else if (typeof avatarPreset === "string" && avatarPreset.trim()) {
        userDoc.avatar = {
            url: avatarPreset.trim(),
            filename: "preset",
        };
    }

    await userDoc.save();
    req.flash("success", "Your profile has been updated.");
    res.redirect("/profile");
};

module.exports.renderPublicProfile = async (req, res) => {
    const { username } = req.params;
    const hostUser = await User.findOne({ username });
    if (!hostUser) {
        req.flash("error", "Host profile not found.");
        return res.redirect("/listings");
    }
    const hostListings = await Listing.find({ owner: hostUser._id });
    res.render("users/publicProfile.ejs", { hostUser, hostListings });
};