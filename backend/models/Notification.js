
const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(
    {
        // User who receives the notification
        recipient: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true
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

const Notification = mongoose.model(
    "Notification",
    notificationSchema
);

module.exports = Notification;
