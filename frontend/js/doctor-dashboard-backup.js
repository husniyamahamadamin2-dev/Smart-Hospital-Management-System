
const API_URL = "http://localhost:5000/api";

const token = localStorage.getItem("token");
const userData = JSON.parse(localStorage.getItem("user") || "{}");

// Check login and doctor role
if (!token || userData.role !== "doctor") {
    alert("Please login as a doctor.");
    window.location.href = "login.html";
}

// Display doctor name
document.getElementById("doctorName").textContent =
    userData.fullName || "Doctor";

// Load doctor's appointments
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

    } catch (error) {
        console.error("Appointments Error:", error);
        document.getElementById("totalAppointments").textContent = "Error";
    }
}

// Load doctor's medical records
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
            : data.medicalRecords || data.records || [];

        document.getElementById("totalMedicalRecords").textContent =
            records.length;

    } catch (error) {
        console.error("Medical Records Error:", error);
        document.getElementById("totalMedicalRecords").textContent = "Error";
    }
}

// Logout
document.getElementById("logoutBtn").addEventListener("click", () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "login.html";
});

// Load dashboard data
if (token && userData.role === "doctor") {
    loadAppointments();
    loadMedicalRecords();
}
