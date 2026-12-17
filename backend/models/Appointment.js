
const mongoose = require("mongoose");

const appointmentSchema = new mongoose.Schema(
    {
        // Patient who books the appointment
        patient: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Patient",
            required: true
        },

        // Doctor selected for appointment
        doctor: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Doctor",
            required: true
        },

        appointmentDate: {
            type: Date,
            required: [true, "Appointment date is required"]
        },

        appointmentTime: {
            type: String,
            required: [true, "Appointment time is required"]
        },

        reason: {
            type: String,
            required: [true, "Appointment reason is required"],
            trim: true,
            maxlength: 500
        },

       status: {
    type: String,
    enum: [
        "Pending",
        "Approved",
        "Completed",
        "Cancelled",
        "Rejected"
    ],
    default: "Pending"
},

        notes: {
            type: String,
            trim: true
        }
    },
    {
        timestamps: true
    }
);

// Create Appointment Model
const Appointment = mongoose.model(
    "Appointment",
    appointmentSchema
);

// Export Appointment Model
module.exports = Appointment;
