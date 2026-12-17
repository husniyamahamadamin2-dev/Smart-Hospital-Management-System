
const mongoose = require("mongoose");

const doctorSchema = new mongoose.Schema(
    {
        // Link doctor to User account
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            unique: true
        },

        specialization: {
            type: String,
            required: [true, "Specialization is required"],
            trim: true
        },

        qualification: {
            type: String,
            required: [true, "Qualification is required"],
            trim: true
        },

        experience: {
            type: Number,
            required: [true, "Experience is required"],
            min: [0, "Experience cannot be negative"]
        },

        consultationFee: {
            type: Number,
            required: [true, "Consultation fee is required"],
            min: [0, "Fee cannot be negative"]
        },

        bio: {
            type: String,
            trim: true,
            maxlength: 500
        },

        isAvailable: {
            type: Boolean,
            default: true
        }
    },
    {
        timestamps: true
    }
);

// Create Doctor Model
const Doctor = mongoose.model("Doctor", doctorSchema);

// Export Doctor Model
module.exports = Doctor;
