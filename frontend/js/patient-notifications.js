
// ==========================================
// PATIENT NOTIFICATIONS JAVASCRIPT
// ==========================================

// Get authentication information
const token = localStorage.getItem("token");
const user = JSON.parse(localStorage.getItem("user") || "null");

// Check patient authentication
if (!token || !user || user.role !== "patient") {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "login.html";
}

// Display patient name
document.getElementById("patientName").textContent =
    user.fullName || "Patient";

// API URL
const API_URL = "http://localhost:5000/api/notifications";

// HTML safety helper
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return entities[character];
    });
}

// Handle expired or invalid token
function handleUnauthorized() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "login.html";
}

// ==========================================
// LOAD NOTIFICATIONS
// ==========================================

async function loadNotifications() {

    const notificationsList =
        document.getElementById("notificationsList");

    try {

        notificationsList.innerHTML =
            '<div class="notification-loading">Loading notifications...</div>';

        const response = await fetch(`${API_URL}/my`, {
            method: "GET",
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (response.status === 401) {
            handleUnauthorized();
            return;
        }

        if (!response.ok) {
            throw new Error(
                data.message || "Failed to load notifications"
            );
        }

        const notifications = data.notifications || [];

        // Update statistics
        document.getElementById("totalNotifications").textContent =
            data.count ?? notifications.length;

        document.getElementById("unreadNotifications").textContent =
            data.unreadCount ?? 0;

        // Update sidebar unread badge
        document.getElementById("sidebarUnreadCount").textContent =
            data.unreadCount ?? 0;

        // Disable mark all button if no unread notifications
        document.getElementById("markAllReadBtn").disabled =
            (data.unreadCount ?? 0) === 0;

        // Display empty message
        if (notifications.length === 0) {

            notificationsList.innerHTML = `
                <div class="notification-empty">
                    <h3>No Notifications</h3>
                    <p>You don't have any notifications yet.</p>
                </div>
            `;

            return;
        }

        // Display notification items
        notificationsList.innerHTML = notifications.map(notification => {

            const isUnread = !notification.isRead;

            const date = notification.createdAt
                ? new Date(notification.createdAt).toLocaleString()
                : "Date unavailable";

            return `
                <div class="notification-item ${isUnread ? "unread" : ""}">

                    <div class="notification-content">

                        <span class="notification-label">
                            ${escapeHTML(notification.type)}
                        </span>

                        <h3>${escapeHTML(notification.title)}</h3>

                        <p>${escapeHTML(notification.message)}</p>

                        <span class="notification-date">
                            ${escapeHTML(date)}
                        </span>

                    </div>

                    ${
                        isUnread
                        ? `
                            <button
                                class="mark-read-btn"
                                data-id="${escapeHTML(notification._id)}">
                                Mark as Read
                            </button>
                        `
                        : `
                            <span class="read-label">
                                Read
                            </span>
                        `
                    }

                </div>
            `;

        }).join("");

    } catch (error) {

        console.error("Notifications Error:", error);

        notificationsList.innerHTML = `
            <div class="notification-empty">
                Failed to load notifications.
                Please refresh the page.
            </div>
        `;
    }
}

// ==========================================
// MARK ONE NOTIFICATION AS READ
// ==========================================

document.getElementById("notificationsList")
    .addEventListener("click", async event => {

        const button = event.target.closest(".mark-read-btn");

        if (!button) {
            return;
        }

        const notificationId = button.dataset.id;

        button.disabled = true;
        button.textContent = "Updating...";

        try {

            const response = await fetch(
                `${API_URL}/${encodeURIComponent(notificationId)}/read`,
                {
                    method: "PATCH",
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (response.status === 401) {
                handleUnauthorized();
                return;
            }

            if (!response.ok) {
                throw new Error(
                    data.message || "Could not mark notification as read"
                );
            }

            // Reload notifications
            await loadNotifications();

        } catch (error) {

            console.error("Mark Read Error:", error);

            alert(error.message);

            button.disabled = false;
            button.textContent = "Mark as Read";
        }
    });

// ==========================================
// MARK ALL NOTIFICATIONS AS READ
// ==========================================

document.getElementById("markAllReadBtn")
    .addEventListener("click", async () => {

        const button = document.getElementById("markAllReadBtn");

        button.disabled = true;
        button.textContent = "Updating...";

        try {

            const response = await fetch(`${API_URL}/my/read-all`, {
                method: "PATCH",
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            const data = await response.json();

            if (response.status === 401) {
                handleUnauthorized();
                return;
            }

            if (!response.ok) {
                throw new Error(
                    data.message || "Could not update notifications"
                );
            }

            alert(data.message);

            // Reload notifications
            await loadNotifications();

        } catch (error) {

            console.error("Mark All Read Error:", error);

            alert(error.message);

            button.disabled = false;
            button.textContent = "Mark All as Read";
        }
    });

// ==========================================
// LOGOUT
// ==========================================

document.getElementById("logoutBtn").addEventListener("click", () => {

    localStorage.removeItem("token");
    localStorage.removeItem("user");

    window.location.href = "login.html";

});

// ==========================================
// INITIALIZE PAGE
// ==========================================

if (token && user && user.role === "patient") {
    loadNotifications();
}
