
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

// Doctor creates a medical record
router.post(
    "/",
    protect,
    authorizeRoles("doctor"),
    createMedicalRecord
);

// Patient views their own medical records
router.get(
    "/my",
    protect,
    authorizeRoles("patient"),
    getMyMedicalRecords
);

// Doctor views their own medical records
router.get(
    "/doctor/my",
    protect,
    authorizeRoles("doctor"),
    getDoctorMedicalRecords
);

// Admin views all medical records
router.get(
    "/",
    protect,
    authorizeRoles("admin"),
    getAllMedicalRecords
);

// Admin and Doctor update medical records
router.put(
    "/:id",
    protect,
    authorizeRoles("admin", "doctor"),
    updateMedicalRecord
);

// Admin only deletes medical records
router.delete(
    "/:id",
    protect,
    authorizeRoles("admin"),
    deleteMedicalRecord
);

module.exports = router;
