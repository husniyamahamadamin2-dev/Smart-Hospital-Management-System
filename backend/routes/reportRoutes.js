
const express = require("express");
const router = express.Router();

// Import report controller
const {
    getHospitalReports
} = require("../controllers/reportController");

// Import authentication middleware
const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

// Admin only reports
router.get(
    "/",
    protect,
    authorizeRoles("admin"),
    getHospitalReports
);

module.exports = router;
