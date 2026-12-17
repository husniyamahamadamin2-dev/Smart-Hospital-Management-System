
const API_URL = "http://localhost:5000/api";

const token = localStorage.getItem("token");
const user = JSON.parse(localStorage.getItem("user") || "{}");

const tableBody = document.getElementById("medicalRecordsTableBody");
const doctorName = document.getElementById("doctorName");

// Check authentication
if (!token || user.role !== "doctor") {
    alert("Please login as a doctor.");
    window.location.href = "login.html";
}

// Display doctor name
doctorName.textContent = user.fullName || "Doctor";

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
            throw new Error(
                data.message || "Failed to load medical records"
            );
        }

        const records = Array.isArray(data)
            ? data
            : data.medicalRecords || data.records || [];

        tableBody.innerHTML = "";

        if (records.length === 0) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="6">No medical records found.</td>
                </tr>
            `;
            return;
        }

        records.forEach((record) => {
            const patientName =
                record.patient?.user?.fullName ||
                record.patient?.fullName ||
                "Unknown Patient";

            const row = document.createElement("tr");

            const values = [
                patientName,
                record.diagnosis || "N/A",
                record.symptoms || "N/A",
                record.treatment || "N/A",
                record.prescription || "N/A",
                record.notes || "N/A"
            ];

            values.forEach((value) => {
                const cell = document.createElement("td");
                cell.textContent = value;
                row.appendChild(cell);
            });

            tableBody.appendChild(row);
        });

    } catch (error) {
        console.error("Medical Records Error:", error);

        tableBody.innerHTML = `
            <tr>
                <td colspan="6">${error.message}</td>
            </tr>
        `;
    }
}

// Logout
document.getElementById("logoutBtn").addEventListener("click", () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "login.html";
});

// Start
if (token && user.role === "doctor") {
    loadMedicalRecords();
}
