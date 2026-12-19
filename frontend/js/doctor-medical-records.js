
const API_URL = "http://localhost:5000/api";

const token = localStorage.getItem("token");
const user = JSON.parse(localStorage.getItem("user") || "{}");

const tableBody = document.getElementById("medicalRecordsTableBody");
const doctorName = document.getElementById("doctorName");

const showAddRecordBtn = document.getElementById("showAddRecordBtn");
const addRecordForm = document.getElementById("addRecordForm");
const medicalRecordForm = document.getElementById("medicalRecordForm");
const cancelRecordBtn = document.getElementById("cancelRecordBtn");
const patientSelect = document.getElementById("patient");

// Authentication
if (!token || user.role !== "doctor") {
    alert("Please login as a doctor.");
    window.location.href = "login.html";
}

// Display doctor name
if (doctorName) {
    doctorName.textContent = user.fullName || "Doctor";
}

// Load patients assigned to this doctor
async function loadDoctorPatients() {
    try {
       const response = await fetch(`${API_URL}/patients/doctor/my`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Failed to load patients");
        }

        const patients = data.patients || [];

        patientSelect.innerHTML = `
            <option value="">Select Patient</option>
        `;

        if (patients.length === 0) {
            patientSelect.innerHTML = `
                <option value="">No assigned patients found</option>
            `;
            return;
        }

        patients.forEach((patient) => {
            const option = document.createElement("option");

            option.value = patient._id;
            option.textContent =
                patient.user?.fullName ||
                patient.fullName ||
                "Unknown Patient";

            patientSelect.appendChild(option);
        });

    } catch (error) {
        console.error("Patient Loading Error:", error);

        patientSelect.innerHTML = `
            <option value="">${error.message}</option>
        `;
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

// Show Add Medical Record Form
if (showAddRecordBtn && addRecordForm) {
    showAddRecordBtn.addEventListener("click", () => {
        addRecordForm.style.display = "block";
        loadDoctorPatients();
    });
}

// Hide form
if (cancelRecordBtn && addRecordForm) {
    cancelRecordBtn.addEventListener("click", () => {
        addRecordForm.style.display = "none";
    });
}

// Create Medical Record
if (medicalRecordForm) {
    medicalRecordForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const saveButton = medicalRecordForm.querySelector(
            'button[type="submit"]'
        );

        const patient = document.getElementById("patient").value;

        const medicalRecordData = {
            patient,
            appointment:
                document.getElementById("appointment")?.value || undefined,
            diagnosis: document.getElementById("diagnosis").value.trim(),
            symptoms: document.getElementById("symptoms").value.trim(),
            treatment: document.getElementById("treatment").value.trim(),
            prescription: document.getElementById("prescription").value.trim(),
            notes: document.getElementById("notes").value.trim()
        };

        if (!patient) {
            alert("Please select a patient.");
            return;
        }

        try {
            if (saveButton) {
                saveButton.disabled = true;
                saveButton.textContent = "Saving...";
            }

            const response = await fetch(`${API_URL}/medical-records`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify(medicalRecordData)
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Medical record creation failed"
                );
            }

            alert("Medical record added successfully!");

            medicalRecordForm.reset();
            addRecordForm.style.display = "none";

            await loadMedicalRecords();

        } catch (error) {
            console.error("Add Medical Record Error:", error);
            alert(error.message);

        } finally {
            if (saveButton) {
                saveButton.disabled = false;
                saveButton.textContent = "Save Medical Record";
            }
        }
    });
}

// Logout
const logoutBtn = document.getElementById("logoutBtn");

if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        window.location.href = "login.html";
    });
}

// Initial load
if (token && user.role === "doctor") {
    loadMedicalRecords();
}
