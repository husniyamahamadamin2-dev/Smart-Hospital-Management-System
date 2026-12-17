
const token = localStorage.getItem("token");
const user = JSON.parse(localStorage.getItem("user") || "null");

const tableBody = document.getElementById("medicalRecordsTableBody");

// Check patient authentication
if (!token || !user || user.role !== "patient") {
    window.location.href = "login.html";
}

// Load patient's medical records
async function loadMedicalRecords() {
    try {
        const response = await fetch(
            "http://localhost:5000/api/medical-records/my",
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
            const doctor = record.doctor?.user || {};

            const values = [
                doctor.fullName || "Unknown Doctor",
                record.diagnosis || "Not specified",
                record.symptoms || "Not specified",
                record.treatment || "Not specified",
                record.prescription || "Not specified",
                record.notes || "No notes"
            ];

            const row = document.createElement("tr");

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
                <td colspan="6">Unable to load medical records.</td>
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

// Start loading
if (token && user && user.role === "patient") {
    loadMedicalRecords();
}
