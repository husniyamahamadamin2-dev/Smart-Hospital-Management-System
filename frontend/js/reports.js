
const API_URL = "http://localhost:5000/api";

// STORE REPORT DATA
let hospitalReportData = null;


// LOAD HOSPITAL REPORTS
const loadHospitalReports = async () => {
    const reportMessage = document.getElementById("reportMessage");

    try {
        const token = localStorage.getItem("token");

        if (!token) {
            alert("Please login as Admin first.");
            window.location.href = "login.html";
            return;
        }

        const response = await fetch(`${API_URL}/reports`, {
            method: "GET",
            headers: {
                "Authorization": `Bearer ${token}`,
                "Content-Type": "application/json"
            }
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Failed to load hospital reports");
        }

        hospitalReportData = data;

        // Hospital statistics
        document.getElementById("totalDoctors").textContent =
            data.statistics.totalDoctors;

        document.getElementById("totalPatients").textContent =
            data.statistics.totalPatients;

        document.getElementById("totalAppointments").textContent =
            data.statistics.totalAppointments;

        document.getElementById("totalMedicalRecords").textContent =
            data.statistics.totalMedicalRecords;

        // Appointment statistics
        document.getElementById("pendingAppointments").textContent =
            data.appointmentStatistics.pending;

        document.getElementById("approvedAppointments").textContent =
            data.appointmentStatistics.approved;

        document.getElementById("completedAppointments").textContent =
            data.appointmentStatistics.completed;

        document.getElementById("cancelledAppointments").textContent =
            data.appointmentStatistics.cancelled;

        document.getElementById("rejectedAppointments").textContent =
            data.appointmentStatistics.rejected;

        reportMessage.textContent =
            "Hospital reports loaded successfully.";

    } catch (error) {
        console.error("Reports Error:", error.message);

        reportMessage.textContent =
            "Failed to load reports: " + error.message;
    }
};


// EXPORT REPORTS TO CSV
const exportReportsCSV = () => {

    if (!hospitalReportData) {
        alert("Please wait until hospital reports are loaded.");
        return;
    }

    const statistics = hospitalReportData.statistics;
    const appointments = hospitalReportData.appointmentStatistics;

    const rows = [
        ["SMART HOSPITAL MANAGEMENT SYSTEM"],
        ["HOSPITAL REPORTS AND ANALYTICS"],
        [],
        ["Hospital Statistics"],
        ["Category", "Total"],
        ["Total Doctors", statistics.totalDoctors],
        ["Total Patients", statistics.totalPatients],
        ["Total Appointments", statistics.totalAppointments],
        ["Total Medical Records", statistics.totalMedicalRecords],
        [],
        ["Appointment Status Report"],
        ["Status", "Total"],
        ["Pending", appointments.pending],
        ["Approved", appointments.approved],
        ["Completed", appointments.completed],
        ["Cancelled", appointments.cancelled],
        ["Rejected", appointments.rejected]
    ];

    const csvContent = rows.map(row =>
        row.map(value => {
            const text = String(value ?? "");
            return `"${text.replace(/"/g, '""')}"`;
        }).join(",")
    ).join("\r\n");

    const blob = new Blob(
        ["\uFEFF" + csvContent],
        { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "Smart-Hospital-Report.csv";

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
};


// ADMIN LOGOUT
const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    window.location.href = "login.html";
};


// LOGOUT BUTTON EVENT
document.getElementById("logoutBtn").addEventListener("click", logout);


// LOAD REPORTS
loadHospitalReports();
