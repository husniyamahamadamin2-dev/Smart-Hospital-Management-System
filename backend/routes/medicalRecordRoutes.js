
const express = require("express");
const router = express.Router();

// Import controller functions
const {
    createMedicalRecord,
    getAllMedicalRecords,
    getMyMedicalRecords,
    getDoctorMedicalRecords,
    updateMedicalRecord,
    deleteMedicalRecord
} = require("../controllers/medicalRecordController");

// Import middleware
const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

// Admin and Doctor: Create medical record
router.post(
    "/",
    protect,
    authorizeRoles("admin", "doctor"),
    createMedicalRecord
);

// Patient: View own medical records
router.get(
    "/my",
    protect,
    authorizeRoles("patient"),
    getMyMedicalRecords
);

// Doctor: View own medical records
router.get(
    "/doctor/my",
    protect,
    authorizeRoles("doctor"),
    getDoctorMedicalRecords
);

// Admin: View all medical records
router.get(
    "/",
    protect,
    authorizeRoles("admin"),
    getAllMedicalRecords
);

// Admin and Doctor: Update medical record
router.put(
    "/:id",
    protect,
    authorizeRoles("admin", "doctor"),
    updateMedicalRecord
);

// Admin: Delete medical record
router.delete(
    "/:id",
    protect,
    authorizeRoles("admin"),
    deleteMedicalRecord
);

module.exports = router;
