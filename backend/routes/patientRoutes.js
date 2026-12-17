
const express = require("express");
const router = express.Router();

// Import patient controller
const {
    createPatient,
    getAllPatients,
    getDoctorPatients,
    getMyPatientProfile,
    updateMyPatientProfile,
    updatePatient,
    deletePatient
} = require("../controllers/patientController");

// Import authentication middleware
const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

// Patient: Get own profile
router.get(
    "/my-profile",
    protect,
    authorizeRoles("patient"),
    getMyPatientProfile
);

// Patient: Update own profile
router.put(
    "/my-profile",
    protect,
    authorizeRoles("patient"),
    updateMyPatientProfile
);

// Doctor: Get assigned patients
router.get(
    "/doctor/my",
    protect,
    authorizeRoles("doctor"),
    getDoctorPatients
);

// Admin: Create patient
router.post(
    "/",
    protect,
    authorizeRoles("admin"),
    createPatient
);

// Admin: Get all patients
router.get(
    "/",
    protect,
    authorizeRoles("admin"),
    getAllPatients
);

// Admin: Update patient
router.put(
    "/:id",
    protect,
    authorizeRoles("admin"),
    updatePatient
);

// Admin: Delete patient
router.delete(
    "/:id",
    protect,
    authorizeRoles("admin"),
    deletePatient
);

// Temporary test route
router.get("/test-doctor-route", (req, res) => {
    res.json({
        message: "Doctor patient route is working!"
    });
});

module.exports = router;
