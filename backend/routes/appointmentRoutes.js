
const express = require("express");
const router = express.Router();

const {
    createAppointment,
    getAllAppointments,
    getMyAppointments,
    getDoctorAppointments,
    updateAppointment,
    cancelAppointment,
    deleteAppointment
} = require("../controllers/appointmentController");

const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

// Create appointment (Admin and Patient)
router.post("/", protect, authorizeRoles("admin", "patient"), createAppointment);

// Patient appointments
router.get("/my", protect, authorizeRoles("patient"), getMyAppointments);

// Doctor appointments
router.get("/doctor/my", protect, authorizeRoles("doctor"), getDoctorAppointments);

// Admin views all appointments
router.get("/", protect, authorizeRoles("admin"), getAllAppointments);

// Admin and Doctor update appointments
router.put("/:id", protect, authorizeRoles("admin", "doctor"), updateAppointment);

// Admin cancels appointment
router.patch("/:id/cancel", protect, authorizeRoles("admin"), cancelAppointment);

// Admin deletes appointment
router.delete("/:id", protect, authorizeRoles("admin"), deleteAppointment);

module.exports = router;
