
const API_URL = "http://localhost:5000/api";

const token = localStorage.getItem("token");

const tableBody = document.getElementById(
    "medicalRecordsTableBody"
);

const message = document.getElementById("message");

// Check login
if (!token) {
    window.location.href = "login.html";
}

// Show message
function showMessage(text, success = true) {
    message.textContent = text;
    message.style.color = success ? "green" : "red";
}

// Load all medical records
async function loadMedicalRecords() {
    try {
        const response = await fetch(
            `${API_URL}/medical-records`,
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

        tableBody.innerHTML = "";

        if (!data.records || data.records.length === 0) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="7">No medical records found.</td>
                </tr>
            `;
            return;
        }

        data.records.forEach(record => {
            const row = document.createElement("tr");

            const patientCell = document.createElement("td");
            patientCell.textContent =
                record.patient?.user?.fullName || "Unknown Patient";

            const doctorCell = document.createElement("td");
            doctorCell.textContent =
                record.doctor?.user?.fullName || "Unknown Doctor";

            const diagnosisCell = document.createElement("td");
            diagnosisCell.textContent = record.diagnosis || "-";

            const symptomsCell = document.createElement("td");
            symptomsCell.textContent = record.symptoms || "-";

            const treatmentCell = document.createElement("td");
            treatmentCell.textContent = record.treatment || "-";

            const prescriptionCell = document.createElement("td");
            prescriptionCell.textContent = record.prescription || "-";

            const actionsCell = document.createElement("td");

            // Edit button
            const editButton = document.createElement("button");
            editButton.textContent = "Edit";
            editButton.className = "action-btn edit-btn";

            editButton.addEventListener("click", () => {
                editMedicalRecord(record);
            });

            // Delete button
            const deleteButton = document.createElement("button");
            deleteButton.textContent = "Delete";
            deleteButton.className = "action-btn delete-btn";

            deleteButton.addEventListener("click", () => {
                deleteMedicalRecord(record._id);
            });

            actionsCell.appendChild(editButton);
            actionsCell.appendChild(deleteButton);

            row.appendChild(patientCell);
            row.appendChild(doctorCell);
            row.appendChild(diagnosisCell);
            row.appendChild(symptomsCell);
            row.appendChild(treatmentCell);
            row.appendChild(prescriptionCell);
            row.appendChild(actionsCell);

            tableBody.appendChild(row);
        });

    } catch (error) {
        showMessage(error.message, false);
        console.error(error);
    }
}

// Edit medical record
async function editMedicalRecord(record) {
    const diagnosis = prompt(
        "Enter diagnosis:",
        record.diagnosis
    );

    if (diagnosis === null) return;

    const symptoms = prompt(
        "Enter symptoms:",
        record.symptoms || ""
    );

    if (symptoms === null) return;

    const treatment = prompt(
        "Enter treatment:",
        record.treatment
    );

    if (treatment === null) return;

    const prescription = prompt(
        "Enter prescription:",
        record.prescription || ""
    );

    if (prescription === null) return;

    const notes = prompt(
        "Enter notes:",
        record.notes || ""
    );

    if (notes === null) return;

    if (!diagnosis.trim() || !treatment.trim()) {
        showMessage(
            "Diagnosis and treatment are required.",
            false
        );
        return;
    }

    try {
        const response = await fetch(
            `${API_URL}/medical-records/${record._id}`,
            {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({
                    diagnosis,
                    symptoms,
                    treatment,
                    prescription,
                    notes
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.message || "Failed to update medical record"
            );
        }

        showMessage("Medical record updated successfully!");
        loadMedicalRecords();

    } catch (error) {
        showMessage(error.message, false);
    }
}

// Delete medical record
async function deleteMedicalRecord(id) {
    const confirmed = confirm(
        "Are you sure you want to permanently delete this medical record?"
    );

    if (!confirmed) return;

    try {
        const response = await fetch(
            `${API_URL}/medical-records/${id}`,
            {
                method: "DELETE",
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.message || "Failed to delete medical record"
            );
        }

        showMessage("Medical record deleted successfully!");
        loadMedicalRecords();

    } catch (error) {
        showMessage(error.message, false);
    }
}

// Logout
document.getElementById("logoutBtn").addEventListener("click", () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    window.location.href = "login.html";
});

// Load records when page opens
loadMedicalRecords();
