
const express = require("express");
const router = express.Router();

const {
    registerUser,
    loginUser,
    changePassword,
    forgotPassword,
    resetPassword
} = require("../controllers/authController");

const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

// Test route
router.get("/test", (req, res) => {
    res.send("Authentication route is working!");
});

// Register route
router.post("/register", registerUser);

// Login route
router.post("/login", loginUser);

// Forgot Password route
router.post("/forgot-password", forgotPassword);

// Reset Password route
router.put("/reset-password/:token", resetPassword);

// Change Password route
router.put("/change-password", protect, changePassword);

// Protected profile route
router.get("/profile", protect, (req, res) => {
    res.status(200).json({
        message: "You are authorized!",
        user: req.user
    });
});

// Admin-only route
router.get("/admin", protect, authorizeRoles("admin"), (req, res) => {
    res.status(200).json({
        message: "Welcome Admin! You have full access.",
        user: req.user
    });
});

module.exports = router;
