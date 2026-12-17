
const User = require("../models/User");
const Doctor = require("../models/Doctor");

// Register a new doctor
const createDoctor = async (req, res) => {
    try {
        const {
            fullName,
            email,
            password,
            phone,
            specialization,
            qualification,
            experience,
            consultationFee,
            bio
        } = req.body;

        if (
            !fullName ||
            !email ||
            !password ||
            !phone ||
            !specialization ||
            !qualification ||
            experience === undefined ||
            consultationFee === undefined
        ) {
            return res.status(400).json({
                message: "Please fill in all required fields"
            });
        }

        const normalizedEmail = email.toLowerCase().trim();

        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(409).json({
                message: "Email already registered"
            });
        }

        const user = await User.create({
            fullName,
            email: normalizedEmail,
            password,
            phone,
            role: "doctor"
        });

        try {
            const doctor = await Doctor.create({
                user: user._id,
                specialization,
                qualification,
                experience,
                consultationFee,
                bio
            });

            return res.status(201).json({
                message: "Doctor registered successfully",
                doctor: {
                    id: doctor._id,
                    fullName: user.fullName,
                    email: user.email,
                    phone: user.phone,
                    role: user.role,
                    specialization: doctor.specialization,
                    qualification: doctor.qualification,
                    experience: doctor.experience,
                    consultationFee: doctor.consultationFee,
                    bio: doctor.bio,
                    isAvailable: doctor.isAvailable
                }
            });
        } catch (error) {
            await User.findByIdAndDelete(user._id);
            throw error;
        }

    } catch (error) {
        return res.status(500).json({
            message: "Doctor registration failed",
            error: error.message
        });
    }
};

// Get all doctors
const getAllDoctors = async (req, res) => {
    try {
        const doctors = await Doctor.find()
            .populate("user", "fullName email phone")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            message: "Doctors retrieved successfully",
            count: doctors.length,
            doctors
        });

    } catch (error) {
        return res.status(500).json({
            message: "Failed to retrieve doctors",
            error: error.message
        });
    }
};

// Update doctor information
const updateDoctor = async (req, res) => {
    try {
        const { id } = req.params;

        const {
            fullName,
            email,
            phone,
            specialization,
            qualification,
            experience,
            consultationFee,
            bio,
            isAvailable
        } = req.body;

        const doctor = await Doctor.findById(id);

        if (!doctor) {
            return res.status(404).json({
                message: "Doctor not found"
            });
        }

        const user = await User.findById(doctor.user);

        if (!user) {
            return res.status(404).json({
                message: "Doctor user account not found"
            });
        }

        // Update full name
        if (fullName !== undefined) {
            user.fullName = fullName.trim();
        }

        // Update email
        if (email !== undefined) {
            const normalizedEmail = email.toLowerCase().trim();

            const existingUser = await User.findOne({
                email: normalizedEmail,
                _id: { $ne: user._id }
            });

            if (existingUser) {
                return res.status(409).json({
                    message: "Email already registered to another user"
                });
            }

            user.email = normalizedEmail;
        }

        // Update phone
        if (phone !== undefined) {
            user.phone = phone.trim();
        }

        // Debug and save User
        console.log("FULL NAME FROM REQUEST:", fullName);
        console.log("FULL NAME BEFORE SAVE:", user.fullName);

        await user.save();

        console.log("FULL NAME AFTER SAVE:", user.fullName);

        // Update Doctor profile
        if (specialization !== undefined) {
            doctor.specialization = specialization;
        }

        if (qualification !== undefined) {
            doctor.qualification = qualification;
        }

        if (experience !== undefined) {
            doctor.experience = experience;
        }

        if (consultationFee !== undefined) {
            doctor.consultationFee = consultationFee;
        }

        if (bio !== undefined) {
            doctor.bio = bio;
        }

        if (isAvailable !== undefined) {
            doctor.isAvailable = isAvailable;
        }

        await doctor.save();

        const updatedDoctor = await Doctor.findById(id)
            .populate("user", "fullName email phone");

        return res.status(200).json({
            message: "Doctor updated successfully",
            doctor: updatedDoctor
        });

    } catch (error) {
        console.error("Doctor update error:", error);

        return res.status(500).json({
            message: "Doctor update failed",
            error: error.message
        });
    }
};
// Get doctor by ID
const getDoctorById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!id.match(/^[0-9a-fA-F]{24}$/)) {
            return res.status(400).json({
                message: "Invalid doctor ID"
            });
        }

        const doctor = await Doctor.findById(id)
            .populate("user", "fullName email phone");

        if (!doctor) {
            return res.status(404).json({
                message: "Doctor not found"
            });
        }

        return res.status(200).json({
            message: "Doctor retrieved successfully",
            doctor
        });

    } catch (error) {
        return res.status(500).json({
            message: "Failed to retrieve doctor",
            error: error.message
        });
    }
};
// Delete doctor
const deleteDoctor = async (req, res) => {
    try {
        const { id } = req.params;

        const doctor = await Doctor.findById(id);

        if (!doctor) {
            return res.status(404).json({
                message: "Doctor not found"
            });
        }

        await User.findByIdAndDelete(doctor.user);
        await Doctor.findByIdAndDelete(id);

        return res.status(200).json({
            message: "Doctor deleted successfully"
        });

    } catch (error) {
        return res.status(500).json({
            message: "Doctor deletion failed",
            error: error.message
        });
    }
};

module.exports = {
    createDoctor,
    getAllDoctors,
    getDoctorById,
    updateDoctor,
    deleteDoctor
};