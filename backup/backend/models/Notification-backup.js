
const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(
    {
        // Patient who receives the notification
        patient: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Patient",
            required: true
        },

        // Notification title
        title: {
            type: String,
            required: [true, "Notification title is required"],
            trim: true
        },

        // Notification message
        message: {
            type: String,
            required: [true, "Notification message is required"],
            trim: true
        },

        // Notification category
        type: {
            type: String,
            enum: [
                "Appointment",
                "Medical Record",
                "General"
            ],
            default: "General"
        },

        // Read or unread status
        isRead: {
            type: Boolean,
            default: false
        }
    },
    {
        timestamps: true
    }
);

// Create Notification Model
const Notification = mongoose.model(
    "Notification",
    notificationSchema
);

// Export Notification Model
module.exports = Notification;
