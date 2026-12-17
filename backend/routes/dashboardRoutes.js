
const express = require("express");
const router = express.Router();

// Import dashboard controller
const {
    getDashboardStats
} = require("../controllers/dashboardController");

// Import authentication middleware
const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

// Admin only dashboard statistics
router.get("/stats", protect, authorizeRoles("admin"), getDashboardStats);

module.exports = router;
