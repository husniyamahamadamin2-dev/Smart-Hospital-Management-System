
const Notification = require("../models/Notification");

// ==========================================
// GET MY NOTIFICATIONS (ADMIN, DOCTOR, PATIENT)
// ==========================================

const getMyNotifications = async (req, res) => {
    try {
        const notifications = await Notification.find({
            recipient: req.user.id
        }).sort({ createdAt: -1 });

        const unreadCount = await Notification.countDocuments({
            recipient: req.user.id,
            isRead: false
        });

        return res.status(200).json({
            message: "Notifications retrieved successfully",
            count: notifications.length,
            unreadCount,
            notifications
        });

    } catch (error) {
        return res.status(500).json({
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
        const notification = await Notification.findOne({
            _id: req.params.id,
            recipient: req.user.id
        });

        if (!notification) {
            return res.status(404).json({
                message: "Notification not found"
            });
        }

        notification.isRead = true;
        await notification.save();

        return res.status(200).json({
            message: "Notification marked as read",
            notification
        });

    } catch (error) {
        return res.status(500).json({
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
        await Notification.updateMany(
            {
                recipient: req.user.id,
                isRead: false
            },
            {
                $set: { isRead: true }
            }
        );

        return res.status(200).json({
            message: "All notifications marked as read"
        });

    } catch (error) {
        return res.status(500).json({
            message: "Failed to update notifications",
            error: error.message
        });
    }
};

// ==========================================
// CREATE NOTIFICATION (INTERNAL FUNCTION)
// ==========================================

const createNotification = async ({
    recipient,
    title,
    message,
    type = "General"
}) => {
    return await Notification.create({
        recipient,
        title,
        message,
        type
    });
};

module.exports = {
    getMyNotifications,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    createNotification
};
