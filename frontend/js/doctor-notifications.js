
const API_URL = "http://localhost:5000/api/notifications";

const token = localStorage.getItem("token");
const user = JSON.parse(localStorage.getItem("user") || "null");

const notificationsList = document.getElementById("notificationsList");
const totalNotifications = document.getElementById("totalNotifications");
const unreadNotifications = document.getElementById("unreadNotifications");
const sidebarUnreadCount = document.getElementById("sidebarUnreadCount");
const markAllReadBtn = document.getElementById("markAllReadBtn");
const doctorName = document.getElementById("doctorName");
const logoutBtn = document.getElementById("logoutBtn");

let notifications = [];

// CHECK LOGIN AND ROLE
if (!token || !user || user.role !== "doctor") {
    window.location.href = "login.html";
}

// DISPLAY DOCTOR NAME
if (doctorName && user) {
    doctorName.textContent = user.fullName || "Doctor";
}

// SAFE HTML
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

// SHOW MESSAGE
function showMessage(message, type = "error") {
    notificationsList.innerHTML = `
        <div class="notification-loading">
            ${escapeHTML(message)}
        </div>
    `;
}

// LOAD NOTIFICATIONS
async function loadNotifications() {
    try {
        const response = await fetch(`${API_URL}/my`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Failed to load notifications");
        }

        notifications = data.notifications || [];

        displayNotifications();

        totalNotifications.textContent = notifications.length;
        unreadNotifications.textContent = data.unreadCount || 0;

        if (sidebarUnreadCount) {
            sidebarUnreadCount.textContent = data.unreadCount || 0;
            sidebarUnreadCount.style.display =
                data.unreadCount > 0 ? "inline-block" : "none";
        }

    } catch (error) {
        showMessage(error.message);
    }
}

// DISPLAY NOTIFICATIONS
function displayNotifications() {
    if (notifications.length === 0) {
        notificationsList.innerHTML = `
            <div class="notification-loading">
                No notifications available.
            </div>
        `;
        return;
    }

    notificationsList.innerHTML = notifications.map(notification => `
        <div class="notification-card ${notification.isRead ? "read" : "unread"}">

            <div class="notification-content">

                <h3>${escapeHTML(notification.title)}</h3>

                <p>${escapeHTML(notification.message)}</p>

                <small>
                    ${escapeHTML(new Date(notification.createdAt).toLocaleString())}
                </small>

            </div>

            ${
                notification.isRead
                    ? `<span class="read-label">Read</span>`
                    : `<button class="mark-read-btn"
                        data-id="${escapeHTML(notification._id)}">
                        Mark as Read
                    </button>`
            }

        </div>
    `).join("");
}

// MARK ONE AS READ
notificationsList.addEventListener("click", async event => {
    const button = event.target.closest(".mark-read-btn");

    if (!button) return;

    const notificationId = button.dataset.id;

    try {
        const response = await fetch(`${API_URL}/${notificationId}/read`, {
            method: "PATCH",
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Failed to update notification");
        }

        await loadNotifications();

    } catch (error) {
        alert(error.message);
    }
});

// MARK ALL AS READ
markAllReadBtn.addEventListener("click", async () => {
    try {
        const response = await fetch(`${API_URL}/my/read-all`, {
            method: "PATCH",
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Failed to update notifications");
        }

        await loadNotifications();

    } catch (error) {
        alert(error.message);
    }
});

// LOGOUT
logoutBtn.addEventListener("click", () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    window.location.href = "login.html";
});

// LOAD WHEN PAGE OPENS
if (token && user && user.role === "doctor") {
    loadNotifications();
}
