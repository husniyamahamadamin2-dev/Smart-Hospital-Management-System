
const MedicalRecord = require("../models/MedicalRecord");
const Patient = require("../models/Patient");
const Doctor = require("../models/Doctor");
const Appointment = require("../models/Appointment");

// ==========================================
// 1. CREATE MEDICAL RECORD (Doctor only)
// ==========================================
const createMedicalRecord = async (req, res) => {
    try {
        const {
            patient,
            appointment,
            diagnosis,
            symptoms,
            treatment,
            prescription,
            notes
        } = req.body;

        // Check required fields
        if (!patient || !diagnosis || !treatment) {
            return res.status(400).json({
                message: "Patient, diagnosis, and treatment are required"
            });
        }

        // Find logged-in doctor
        const doctor = await Doctor.findOne({
            user: req.user.id
        });

        if (!doctor) {
            return res.status(404).json({
                message: "Doctor profile not found"
            });
        }

        // Check patient
        const existingPatient = await Patient.findById(patient);

        if (!existingPatient) {
            return res.status(404).json({
                message: "Patient not found"
            });
        }

        // Check appointment if provided
        if (appointment) {
            const existingAppointment =
                await Appointment.findById(appointment);

            if (!existingAppointment) {
                return res.status(404).json({
                    message: "Appointment not found"
                });
            }

            // Ensure appointment belongs to this doctor and patient
            if (
                existingAppointment.doctor.toString() !== doctor._id.toString() ||
                existingAppointment.patient.toString() !== patient
            ) {
                return res.status(403).json({
                    message: "Appointment does not belong to this doctor and patient"
                });
            }
        }

        // Create medical record
        const medicalRecord = await MedicalRecord.create({
            patient,
            doctor: doctor._id,
            appointment,
            diagnosis,
            symptoms,
            treatment,
            prescription,
            notes
        });

        return res.status(201).json({
            message: "Medical record created successfully",
            medicalRecord
        });

    } catch (error) {
        return res.status(500).json({
            message: "Medical record creation failed",
            error: error.message
        });
    }
};


// ==========================================
// 2. GET ALL MEDICAL RECORDS (Admin only)
// ==========================================
const getAllMedicalRecords = async (req, res) => {
    try {
        const records = await MedicalRecord.find()
            .populate({
                path: "patient",
                populate: {
                    path: "user",
                    select: "fullName email phone"
                }
            })
            .populate({
                path: "doctor",
                populate: {
                    path: "user",
                    select: "fullName email phone"
                }
            })
            .populate("appointment")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            message: "Medical records retrieved successfully",
            count: records.length,
            records
        });

    } catch (error) {
        return res.status(500).json({
            message: "Failed to retrieve medical records",
            error: error.message
        });
    }
};


// ==========================================
// 3. GET MY MEDICAL RECORDS (Patient only)
// ==========================================
const getMyMedicalRecords = async (req, res) => {
    try {
        const patient = await Patient.findOne({
            user: req.user.id
        });

        if (!patient) {
            return res.status(404).json({
                message: "Patient profile not found"
            });
        }

        const records = await MedicalRecord.find({
            patient: patient._id
        })
            .populate({
                path: "doctor",
                populate: {
                    path: "user",
                    select: "fullName email phone"
                }
            })
            .populate("appointment")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            message: "Your medical records retrieved successfully",
            count: records.length,
            records
        });

    } catch (error) {
        return res.status(500).json({
            message: "Failed to retrieve your medical records",
            error: error.message
        });
    }
};


// ==========================================
// 4. GET DOCTOR MEDICAL RECORDS (Doctor only)
// ==========================================
const getDoctorMedicalRecords = async (req, res) => {
    try {
        const doctor = await Doctor.findOne({
            user: req.user.id
        });

        if (!doctor) {
            return res.status(404).json({
                message: "Doctor profile not found"
            });
        }

        const records = await MedicalRecord.find({
            doctor: doctor._id
        })
            .populate({
                path: "patient",
                populate: {
                    path: "user",
                    select: "fullName email phone"
                }
            })
            .populate("appointment")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            message: "Your medical records retrieved successfully",
            count: records.length,
            records
        });

    } catch (error) {
        return res.status(500).json({
            message: "Failed to retrieve your medical records",
            error: error.message
        });
    }
};


// ==========================================
// 5. UPDATE MEDICAL RECORD
// Admin and record owner Doctor
// ==========================================
const updateMedicalRecord = async (req, res) => {
    try {
        const record = await MedicalRecord.findById(req.params.id);

        if (!record) {
            return res.status(404).json({
                message: "Medical record not found"
            });
        }

        // Doctor can update only their own records
        if (req.user.role === "doctor") {
            const doctor = await Doctor.findOne({
                user: req.user.id
            });

            if (
                !doctor ||
                record.doctor.toString() !== doctor._id.toString()
            ) {
                return res.status(403).json({
                    message: "Access denied. You can only update your own medical records."
                });
            }
        }

        const {
            diagnosis,
            symptoms,
            treatment,
            prescription,
            notes
        } = req.body;

        // Update only provided fields
        if (diagnosis !== undefined) {
            record.diagnosis = diagnosis;
        }

        if (symptoms !== undefined) {
            record.symptoms = symptoms;
        }

        if (treatment !== undefined) {
            record.treatment = treatment;
        }

        if (prescription !== undefined) {
            record.prescription = prescription;
        }

        if (notes !== undefined) {
            record.notes = notes;
        }

        await record.save();

        return res.status(200).json({
            message: "Medical record updated successfully",
            record
        });

    } catch (error) {
        return res.status(500).json({
            message: "Medical record update failed",
            error: error.message
        });
    }
};


// ==========================================
// 6. DELETE MEDICAL RECORD (Admin only)
// ==========================================
const deleteMedicalRecord = async (req, res) => {
    try {
        const record = await MedicalRecord.findById(req.params.id);

        if (!record) {
            return res.status(404).json({
                message: "Medical record not found"
            });
        }

        await MedicalRecord.findByIdAndDelete(req.params.id);

        return res.status(200).json({
            message: "Medical record deleted successfully"
        });

    } catch (error) {
        return res.status(500).json({
            message: "Medical record deletion failed",
            error: error.message
        });
    }
};


// ==========================================
// EXPORT CONTROLLER FUNCTIONS
// ==========================================
module.exports = {
    createMedicalRecord,
    getAllMedicalRecords,
    getMyMedicalRecords,
    getDoctorMedicalRecords,
    updateMedicalRecord,
    deleteMedicalRecord
};
