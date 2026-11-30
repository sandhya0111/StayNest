const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync.js");
const { saveRedirectUrl, isLoggedIn } = require("../middleware.js");
const passport = require("passport");
const multer = require("multer");
const { storage } = require("../cloudConfig.js");
const upload = multer({ storage });

const userController = require("../controller/users.js");

router.route("/signup")
    .get(userController.renderSignup)
    .post(wrapAsync(userController.signup));

router.route("/login")
    .get(userController.renderLogin)
    .post(
        saveRedirectUrl,
        passport.authenticate("local", { failureRedirect: "/login", failureFlash: true }),
        userController.login
    );

// Profile routes
router.route("/profile")
    .get(isLoggedIn, wrapAsync(userController.renderProfile))
    .put(isLoggedIn, upload.single("avatar"), wrapAsync(userController.updateProfile));

// Public host profile
router.get("/users/:username", wrapAsync(userController.renderPublicProfile));

// Logout
router.get("/logout", userController.logout);

module.exports = router;