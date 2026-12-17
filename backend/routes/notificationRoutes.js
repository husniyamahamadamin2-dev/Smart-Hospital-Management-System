
const express = require("express");
const router = express.Router();

const {
    getMyNotifications,
    markNotificationAsRead,
    markAllNotificationsAsRead
} = require("../controllers/notificationController");

const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

// All authenticated users can view their own notifications
router.get(
    "/my",
    protect,
    authorizeRoles("admin", "doctor", "patient"),
    getMyNotifications
);

// Mark all my notifications as read
router.patch(
    "/my/read-all",
    protect,
    authorizeRoles("admin", "doctor", "patient"),
    markAllNotificationsAsRead
);

// Mark one of my notifications as read
router.patch(
    "/:id/read",
    protect,
    authorizeRoles("admin", "doctor", "patient"),
    markNotificationAsRead
);

module.exports = router;
