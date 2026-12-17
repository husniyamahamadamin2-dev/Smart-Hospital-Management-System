const mongoose = require("mongoose");

const patientSchema = new mongoose.Schema(
    {
        // Link patient to User account
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            unique: true
        },

        dateOfBirth: {
            type: Date
        },

        gender: {
            type: String,
            enum: ["Male", "Female", "Other"]
        },

        bloodGroup: {
            type: String,
            enum: [
                "A+",
                "A-",
                "B+",
                "B-",
                "AB+",
                "AB-",
                "O+",
                "O-"
            ]
        },

        address: {
            type: String,
            trim: true
        },

        emergencyContact: {
            type: String,
            trim: true
        },

        medicalHistory: {
            type: String,
            trim: true
        }
    },
    {
        timestamps: true
    }
);

// Create Patient Model
const Patient = mongoose.model("Patient", patientSchema);

// Export Patient Model
module.exports = Patient;