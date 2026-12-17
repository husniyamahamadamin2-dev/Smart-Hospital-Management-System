
const Notification = require("../models/Notification");
const Patient = require("../models/Patient");

// ==========================================
// GET MY NOTIFICATIONS
// ==========================================

const getMyNotifications = async (req, res) => {
    try {
        const patient = await Patient.findOne({
            user: req.user.id
        });

        if (!patient) {
            return res.status(404).json({
                message: "Patient profile not found"
            });
        }

        const notifications = await Notification.find({
            patient: patient._id
        }).sort({ createdAt: -1 });

        const unreadCount = await Notification.countDocuments({
            patient: patient._id,
            isRead: false
        });

        res.status(200).json({
            message: "Notifications retrieved successfully",
            count: notifications.length,
            unreadCount,
            notifications
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to retrieve notifications",
            error: error.message
        });
    }
};


// ==========================================
// MARK ONE NOTIFICATION AS READ
// ==========================================

const markNotificationAsRead = async (req, res) => {
    try {
        const patient = await Patient.findOne({
            user: req.user.id
        });

        if (!patient) {
            return res.status(404).json({
                message: "Patient profile not found"
            });
        }

        const notification = await Notification.findOne({
            _id: req.params.id,
            patient: patient._id
        });

        if (!notification) {
            return res.status(404).json({
                message: "Notification not found"
            });
        }

        notification.isRead = true;

        await notification.save();

        res.status(200).json({
            message: "Notification marked as read",
            notification
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to update notification",
            error: error.message
        });
    }
};


// ==========================================
// MARK ALL NOTIFICATIONS AS READ
// ==========================================

const markAllNotificationsAsRead = async (req, res) => {
    try {
        const patient = await Patient.findOne({
            user: req.user.id
        });

        if (!patient) {
            return res.status(404).json({
                message: "Patient profile not found"
            });
        }

        await Notification.updateMany(
            {
                patient: patient._id,
                isRead: false
            },
            {
                $set: { isRead: true }
            }
        );

        res.status(200).json({
            message: "All notifications marked as read"
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to update notifications",
            error: error.message
        });
    }
};


// ==========================================
// EXPORT FUNCTIONS
// ==========================================

module.exports = {
    getMyNotifications,
    markNotificationAsRead,
    markAllNotificationsAsRead
};
