

const API_URL = "http://localhost:5000/api";

const token = localStorage.getItem("token");
const userData = JSON.parse(localStorage.getItem("user") || "{}");

// CHECK DOCTOR AUTHENTICATION
if (!token || userData.role !== "doctor") {
    alert("Please login as a doctor.");
    window.location.href = "login.html";
}

// DISPLAY DOCTOR NAME
document.getElementById("doctorName").textContent =
    userData.fullName || "Doctor";


// LOAD APPOINTMENT STATISTICS
async function loadAppointments() {
    try {
        const response = await fetch(
            `${API_URL}/appointments/doctor/my`,
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Failed to load appointments");
        }

        const appointments = Array.isArray(data)
            ? data
            : data.appointments || [];

        document.getElementById("totalAppointments").textContent =
            appointments.length;

        document.getElementById("pendingAppointments").textContent =
            appointments.filter(a => a.status === "Pending").length;

        document.getElementById("approvedAppointments").textContent =
            appointments.filter(a => a.status === "Approved").length;

        document.getElementById("completedAppointments").textContent =
            appointments.filter(a => a.status === "Completed").length;

    } catch (error) {
        console.error("Appointments Error:", error);

        document.getElementById("totalAppointments").textContent = "Error";
        document.getElementById("pendingAppointments").textContent = "Error";
        document.getElementById("approvedAppointments").textContent = "Error";
        document.getElementById("completedAppointments").textContent = "Error";
    }
}


// LOAD DOCTOR MEDICAL RECORDS
async function loadMedicalRecords() {
    try {
        const response = await fetch(
            `${API_URL}/medical-records/doctor/my`,
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Failed to load medical records");
        }

        const records = Array.isArray(data)
            ? data
            : data.records || data.medicalRecords || [];

        document.getElementById("totalMedicalRecords").textContent =
            records.length;

    } catch (error) {
        console.error("Medical Records Error:", error);
        document.getElementById("totalMedicalRecords").textContent = "Error";
    }
}


// LOAD UNREAD NOTIFICATIONS
async function loadDashboardNotifications() {
    try {
        const response = await fetch(
            `${API_URL}/notifications/my`,
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Failed to load notifications");
        }

        const unreadCount = data.unreadCount || 0;

        const dashboardCount =
            document.getElementById("dashboardUnreadCount");

        const sidebarCount =
            document.getElementById("sidebarUnreadCount");

        if (dashboardCount) {
            dashboardCount.textContent = unreadCount;
        }

        if (sidebarCount) {
            sidebarCount.textContent = unreadCount;
            sidebarCount.style.display =
                unreadCount > 0 ? "inline-block" : "none";
        }

    } catch (error) {
        console.error("Notifications Error:", error.message);
    }
}


// LOGOUT
document.getElementById("logoutBtn").addEventListener("click", () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "login.html";
});


// LOAD DASHBOARD INFORMATION
if (token && userData.role === "doctor") {
    loadAppointments();
    loadMedicalRecords();
    loadDashboardNotifications();
}
