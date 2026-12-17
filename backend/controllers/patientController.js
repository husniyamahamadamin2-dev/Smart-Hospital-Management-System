
const User = require("../models/User");
const Patient = require("../models/Patient");
const Doctor = require("../models/Doctor");
const Appointment = require("../models/Appointment");

// Create a new patient profile (Admin)
const createPatient = async (req, res) => {
    try {
        const {
            user,
            dateOfBirth,
            gender,
            bloodGroup,
            address,
            emergencyContact,
            medicalHistory
        } = req.body;

        if (!user) {
            return res.status(400).json({ message: "User ID is required" });
        }

        const existingUser = await User.findById(user);

        if (!existingUser) {
            return res.status(404).json({ message: "User not found" });
        }

        if (existingUser.role !== "patient") {
            return res.status(400).json({
                message: "This User is not registered as a patient"
            });
        }

        const existingPatient = await Patient.findOne({ user: existingUser._id });

        if (existingPatient) {
            return res.status(409).json({
                message: "Patient profile already exists"
            });
        }

        const patient = await Patient.create({
            user: existingUser._id,
            dateOfBirth,
            gender,
            bloodGroup,
            address,
            emergencyContact,
            medicalHistory
        });

        return res.status(201).json({
            message: "Patient profile created successfully",
            patient: {
                id: patient._id,
                fullName: existingUser.fullName,
                email: existingUser.email,
                phone: existingUser.phone,
                dateOfBirth: patient.dateOfBirth,
                gender: patient.gender,
                bloodGroup: patient.bloodGroup,
                address: patient.address,
                emergencyContact: patient.emergencyContact,
                medicalHistory: patient.medicalHistory
            }
        });

    } catch (error) {
        console.error("Create Patient Error:", error);
        return res.status(500).json({
            message: "Patient profile creation failed",
            error: error.message
        });
    }
};


// Get all patients (Admin)
const getAllPatients = async (req, res) => {
    try {
        const patients = await Patient.find()
            .populate("user", "fullName email phone")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            message: "Patients retrieved successfully",
            count: patients.length,
            patients
        });

    } catch (error) {
        console.error("Get Patients Error:", error);
        return res.status(500).json({
            message: "Failed to retrieve patients",
            error: error.message
        });
    }
};


// Get patients assigned to logged-in doctor
const getDoctorPatients = async (req, res) => {
    try {
        const doctor = await Doctor.findOne({ user: req.user.id });

        if (!doctor) {
            return res.status(404).json({
                message: "Doctor profile not found"
            });
        }

        const appointments = await Appointment.find({
            doctor: doctor._id,
            status: { $in: ["Approved", "Completed"] }
        }).select("patient");

        const patientIds = [
            ...new Set(appointments.map(item => item.patient.toString()))
        ];

        const patients = await Patient.find({
            _id: { $in: patientIds }
        })
            .populate("user", "fullName email phone")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            message: "Your assigned patients retrieved successfully",
            count: patients.length,
            patients
        });

    } catch (error) {
        console.error("Get Doctor Patients Error:", error);
        return res.status(500).json({
            message: "Failed to retrieve your assigned patients",
            error: error.message
        });
    }
};


// Get logged-in patient's own profile
const getMyPatientProfile = async (req, res) => {
    try {
        const patient = await Patient.findOne({
            user: req.user.id
        }).populate("user", "fullName email phone");

        if (!patient) {
            return res.status(404).json({
                message: "Patient profile not found"
            });
        }

        return res.status(200).json({
            message: "Your patient profile retrieved successfully",
            patient
        });

    } catch (error) {
        console.error("Get My Profile Error:", error);
        return res.status(500).json({
            message: "Failed to retrieve your patient profile",
            error: error.message
        });
    }
};


// Update logged-in patient's own profile
const updateMyPatientProfile = async (req, res) => {
    try {
        const allowedFields = [
            "dateOfBirth",
            "gender",
            "address",
            "emergencyContact"
        ];

        const receivedFields = Object.keys(req.body || {});

        const invalidFields = receivedFields.filter(
            field => !allowedFields.includes(field)
        );

        if (invalidFields.length > 0) {
            return res.status(400).json({
                message: "You are not allowed to update: " +
                    invalidFields.join(", ")
            });
        }

        if (receivedFields.length === 0) {
            return res.status(400).json({
                message: "Please provide at least one field to update"
            });
        }

        const patient = await Patient.findOne({ user: req.user.id });

        if (!patient) {
            return res.status(404).json({
                message: "Patient profile not found"
            });
        }

        const {
            dateOfBirth,
            gender,
            address,
            emergencyContact
        } = req.body;

        if (dateOfBirth !== undefined) {
            const datePattern = /^\d{4}-\d{2}-\d{2}$/;
            const date = new Date(dateOfBirth);

            if (
                typeof dateOfBirth !== "string" ||
                !datePattern.test(dateOfBirth) ||
                Number.isNaN(date.getTime()) ||
                date.toISOString().slice(0, 10) !== dateOfBirth
            ) {
                return res.status(400).json({
                    message: "Please provide a valid date of birth"
                });
            }

            const today = new Date();
            today.setHours(0, 0, 0, 0);

            if (date > today) {
                return res.status(400).json({
                    message: "Date of birth cannot be in the future"
                });
            }

            patient.dateOfBirth = date;
        }

        if (gender !== undefined) {
            if (!["Male", "Female", "Other"].includes(gender)) {
                return res.status(400).json({
                    message: "Gender must be Male, Female, or Other"
                });
            }
            patient.gender = gender;
        }

        if (address !== undefined) {
            if (
                typeof address !== "string" ||
                address.trim().length < 2 ||
                address.trim().length > 200
            ) {
                return res.status(400).json({
                    message: "Address must contain 2 to 200 characters"
                });
            }
            patient.address = address.trim();
        }

        if (emergencyContact !== undefined) {
            const phone = String(emergencyContact).trim();

            if (!/^\+?[0-9]{7,15}$/.test(phone)) {
                return res.status(400).json({
                    message: "Please provide a valid emergency contact number"
                });
            }
            patient.emergencyContact = phone;
        }

        await patient.save();

        const updatedPatient = await Patient.findById(patient._id)
            .populate("user", "fullName email phone");

        return res.status(200).json({
            message: "Your profile updated successfully",
            patient: updatedPatient
        });

    } catch (error) {
        console.error("Profile Update Error:", error);
        return res.status(400).json({
            message: "Profile update failed",
            error: error.message
        });
    }
};


// Update patient information (Admin)
const updatePatient = async (req, res) => {
    try {
        const patient = await Patient.findById(req.params.id);

        if (!patient) {
            return res.status(404).json({
                message: "Patient not found"
            });
        }

        const user = await User.findById(patient.user);

        if (!user) {
            return res.status(404).json({
                message: "Patient user account not found"
            });
        }

        const {
            fullName,
            phone,
            dateOfBirth,
            gender,
            bloodGroup,
            address,
            emergencyContact,
            medicalHistory
        } = req.body;

        if (fullName !== undefined) {
            user.fullName = fullName.trim();
        }

        if (phone !== undefined) {
            user.phone = phone.trim();
        }

        if (dateOfBirth !== undefined) {
            patient.dateOfBirth = dateOfBirth;
        }

        if (gender !== undefined) {
            patient.gender = gender;
        }

        if (bloodGroup !== undefined) {
            patient.bloodGroup = bloodGroup;
        }

        if (address !== undefined) {
            patient.address = address.trim();
        }

        if (emergencyContact !== undefined) {
            patient.emergencyContact = emergencyContact.trim();
        }

        if (medicalHistory !== undefined) {
            patient.medicalHistory = medicalHistory.trim();
        }

        await user.validate();
        await patient.validate();

        await user.save();
        await patient.save();

        const updatedPatient = await Patient.findById(patient._id)
            .populate("user", "fullName email phone");

        return res.status(200).json({
            message: "Patient updated successfully",
            patient: updatedPatient
        });

    } catch (error) {
        console.error("Admin Update Patient Error:", error);
        return res.status(400).json({
            message: "Patient update failed",
            error: error.message
        });
    }
};


// Delete patient (Admin)
const deletePatient = async (req, res) => {
    try {
        const patient = await Patient.findById(req.params.id);

        if (!patient) {
            return res.status(404).json({
                message: "Patient not found"
            });
        }

        await User.findByIdAndDelete(patient.user);
        await Patient.findByIdAndDelete(patient._id);

        return res.status(200).json({
            message: "Patient deleted successfully"
        });

    } catch (error) {
        console.error("Delete Patient Error:", error);
        return res.status(500).json({
            message: "Patient deletion failed",
            error: error.message
        });
    }
};


// Export all patient functions
module.exports = {
    createPatient,
    getAllPatients,
    getDoctorPatients,
    getMyPatientProfile,
    updateMyPatientProfile,
    updatePatient,
    deletePatient
};
