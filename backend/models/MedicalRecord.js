
const mongoose = require("mongoose");

const medicalRecordSchema = new mongoose.Schema(
    {
        patient: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Patient",
            required: true
        },

        doctor: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Doctor",
            required: true
        },

        appointment: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Appointment"
        },

        diagnosis: {
            type: String,
            required: [true, "Diagnosis is required"],
            trim: true,
            maxlength: 1000
        },

        symptoms: {
            type: String,
            trim: true,
            maxlength: 1000
        },

        treatment: {
            type: String,
            required: [true, "Treatment is required"],
            trim: true,
            maxlength: 1000
        },

        prescription: {
            type: String,
            trim: true,
            maxlength: 1000
        },

        notes: {
            type: String,
            trim: true,
            maxlength: 2000
        }
    },
    {
        timestamps: true
    }
);

const MedicalRecord = mongoose.model(
    "MedicalRecord",
    medicalRecordSchema
);

module.exports = MedicalRecord;
