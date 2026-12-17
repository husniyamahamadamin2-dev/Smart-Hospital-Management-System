
const Doctor = require("../models/Doctor");
const Patient = require("../models/Patient");
const Appointment = require("../models/Appointment");
const MedicalRecord = require("../models/MedicalRecord");

// Get dashboard statistics (Admin only)
const getDashboardStats = async (req, res) => {
    try {
        const totalDoctors = await Doctor.countDocuments();

        const totalPatients = await Patient.countDocuments();

        const totalAppointments = await Appointment.countDocuments();

        const totalMedicalRecords = await MedicalRecord.countDocuments();

        res.status(200).json({
            message: "Dashboard statistics retrieved successfully",
            statistics: {
                totalDoctors,
                totalPatients,
                totalAppointments,
                totalMedicalRecords
            }
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to retrieve dashboard statistics",
            error: error.message
        });
    }
};

module.exports = {
    getDashboardStats
};
