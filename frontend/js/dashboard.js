
const API_URL = "http://localhost:5000/api";

// CHECK ADMIN ACCESS
const checkAdminAccess = () => {
    const token = localStorage.getItem("token");
    const storedUser = localStorage.getItem("user");

    if (!token || !storedUser) {
        alert("Please login first.");
        window.location.href = "login.html";
        return false;
    }

    let user;

    try {
        user = JSON.parse(storedUser);
    } catch (error) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        window.location.href = "login.html";
        return false;
    }

    if (!user || user.role !== "admin") {
        alert("Access denied. Admin only.");

        if (user && user.role === "patient") {
            window.location.href = "patient-dashboard.html";
        } else if (user && user.role === "doctor") {
            window.location.href = "doctor-dashboard.html";
        } else {
            localStorage.removeItem("token");
            localStorage.removeItem("user");
            window.location.href = "login.html";
        }

        return false;
    }

    return true;
};


// LOAD DASHBOARD STATISTICS
const loadDashboardStats = async () => {
    try {
        const token = localStorage.getItem("token");

        const response = await fetch(`${API_URL}/dashboard/stats`, {
            method: "GET",
            headers: {
                "Authorization": `Bearer ${token}`,
                "Content-Type": "application/json"
            }
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Failed to load dashboard");
        }

        document.getElementById("totalDoctors").textContent =
            data.statistics.totalDoctors;

        document.getElementById("totalPatients").textContent =
            data.statistics.totalPatients;

        document.getElementById("totalAppointments").textContent =
            data.statistics.totalAppointments;

        document.getElementById("totalMedicalRecords").textContent =
            data.statistics.totalMedicalRecords;

    } catch (error) {
        console.error("Dashboard Error:", error.message);
        alert(error.message);
    }
};


// LOAD ADMIN NOTIFICATIONS
const loadDashboardNotifications = async () => {
    try {
        const token = localStorage.getItem("token");

        const response = await fetch(`${API_URL}/notifications/my`, {
            method: "GET",
            headers: {
                "Authorization": `Bearer ${token}`,
                "Content-Type": "application/json"
            }
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.message || "Failed to load notifications"
            );
        }

        const unreadCount = data.unreadCount || 0;

        const dashboardUnreadCount =
            document.getElementById("dashboardUnreadCount");

        const sidebarUnreadCount =
            document.getElementById("sidebarUnreadCount");

        if (dashboardUnreadCount) {
            dashboardUnreadCount.textContent = unreadCount;
        }

        if (sidebarUnreadCount) {
            sidebarUnreadCount.textContent = unreadCount;
            sidebarUnreadCount.style.display =
                unreadCount > 0 ? "inline-block" : "none";
        }

    } catch (error) {
        console.error("Notification Error:", error.message);
    }
};


// ADMIN LOGOUT
const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    window.location.href = "login.html";
};


// INITIALIZE ADMIN DASHBOARD
if (checkAdminAccess()) {
    document.getElementById("logoutBtn")
        .addEventListener("click", logout);

    loadDashboardStats();
    loadDashboardNotifications();
}
