
const Doctor = require("../models/Doctor");
const Patient = require("../models/Patient");
const Appointment = require("../models/Appointment");
const MedicalRecord = require("../models/MedicalRecord");

// GET HOSPITAL REPORTS
const getHospitalReports = async (req, res) => {
    try {
        const totalDoctors = await Doctor.countDocuments();
        const totalPatients = await Patient.countDocuments();
        const totalAppointments = await Appointment.countDocuments();
        const totalMedicalRecords = await MedicalRecord.countDocuments();

        // Count appointments by status
        const pending = await Appointment.countDocuments({
            status: "Pending"
        });

        const approved = await Appointment.countDocuments({
            status: "Approved"
        });

        const completed = await Appointment.countDocuments({
            status: "Completed"
        });

        const cancelled = await Appointment.countDocuments({
            status: "Cancelled"
        });

        const rejected = await Appointment.countDocuments({
            status: "Rejected"
        });

        return res.status(200).json({
            message: "Hospital reports retrieved successfully",

            statistics: {
                totalDoctors,
                totalPatients,
                totalAppointments,
                totalMedicalRecords
            },

            appointmentStatistics: {
                pending,
                approved,
                completed,
                cancelled,
                rejected
            }
        });

    } catch (error) {
        return res.status(500).json({
            message: "Failed to retrieve hospital reports",
            error: error.message
        });
    }
};

module.exports = {
    getHospitalReports
};
