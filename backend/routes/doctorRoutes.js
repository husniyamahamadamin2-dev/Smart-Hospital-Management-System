
const express = require("express");
const router = express.Router();

// Import doctor controller
const {
    createDoctor,
    getAllDoctors,
    getDoctorById,
    updateDoctor,
    deleteDoctor
} = require("../controllers/doctorController");

// Import authentication middleware
const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

// Admin only: Register a new doctor
router.post(
    "/",
    protect,
    authorizeRoles("admin"),
    createDoctor
);

// Admin and Patient: Get all doctors
router.get(
    "/",
    protect,
    authorizeRoles("admin", "patient"),
    getAllDoctors
);

// Admin only: Get doctor by ID
router.get(
    "/:id",
    protect,
    authorizeRoles("admin"),
    getDoctorById
);

// Admin only: Update doctor information
router.put(
    "/:id",
    protect,
    authorizeRoles("admin"),
    updateDoctor
);

// Admin only: Delete doctor
router.delete(
    "/:id",
    protect,
    authorizeRoles("admin"),
    deleteDoctor
);

module.exports = router;
