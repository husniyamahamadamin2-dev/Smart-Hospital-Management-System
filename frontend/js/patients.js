
const API_URL = "http://localhost:5000/api";

const token = localStorage.getItem("token");

const patientsTableBody = document.getElementById("patientsTableBody");
const addPatientBtn = document.getElementById("addPatientBtn");
const patientModal = document.getElementById("patientModal");
const patientForm = document.getElementById("patientForm");
const closeModalBtn = document.getElementById("closeModalBtn");
const cancelBtn = document.getElementById("cancelBtn");
const modalTitle = document.getElementById("modalTitle");
const message = document.getElementById("message");
const searchPatient = document.getElementById("searchPatient");

let patients = [];

// Check admin login
if (!token) {
    alert("Please login first.");
    window.location.href = "login.html";
}

// Display message
function showMessage(text, success = false) {
    message.textContent = text;
    message.style.color = success ? "#16a34a" : "#dc2626";

    setTimeout(() => {
        message.textContent = "";
    }, 4000);
}

// Open modal
function openModal() {
    patientForm.reset();
    document.getElementById("patientId").value = "";

    document.getElementById("email").disabled = false;
    document.getElementById("passwordGroup").style.display = "flex";
    document.getElementById("password").required = true;

    modalTitle.textContent = "Add New Patient";
    document.getElementById("savePatientBtn").textContent = "Save Patient";

    patientModal.style.display = "flex";
}

// Close modal
function closeModal() {
    patientModal.style.display = "none";
    patientForm.reset();
}

addPatientBtn.addEventListener("click", openModal);
closeModalBtn.addEventListener("click", closeModal);
cancelBtn.addEventListener("click", closeModal);

patientModal.addEventListener("click", (event) => {
    if (event.target === patientModal) {
        closeModal();
    }
});

// Load all patients
async function loadPatients() {
    try {
        const response = await fetch(`${API_URL}/patients`, {
            method: "GET",
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Failed to load patients");
        }

        patients = data.patients || [];
        displayPatients(patients);

    } catch (error) {
        showMessage(error.message);

        patientsTableBody.innerHTML = `
            <tr>
                <td colspan="6">Unable to load patients.</td>
            </tr>
        `;
    }
}

// Display patients
function displayPatients(patientList) {
    patientsTableBody.innerHTML = "";

    if (patientList.length === 0) {
        patientsTableBody.innerHTML = `
            <tr>
                <td colspan="6">No patients found.</td>
            </tr>
        `;
        return;
    }

    patientList.forEach((patient) => {
        const user = patient.user || {};
        const row = document.createElement("tr");

        const values = [
            user.fullName || "N/A",
            user.email || "N/A",
            user.phone || "N/A",
            patient.gender || "N/A",
            patient.bloodGroup || "N/A"
        ];

        values.forEach((value) => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        const actionsCell = document.createElement("td");

        const editButton = document.createElement("button");
        editButton.textContent = "Edit";
        editButton.className = "edit-btn";
        editButton.addEventListener("click", () => editPatient(patient));

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";
        deleteButton.addEventListener("click", () => deletePatient(patient._id));

        actionsCell.appendChild(editButton);
        actionsCell.appendChild(deleteButton);
        row.appendChild(actionsCell);

        patientsTableBody.appendChild(row);
    });
}

// Search patients
searchPatient.addEventListener("input", () => {
    const searchValue = searchPatient.value.toLowerCase().trim();

    const filteredPatients = patients.filter((patient) => {
        const user = patient.user || {};

        return (
            (user.fullName || "").toLowerCase().includes(searchValue) ||
            (user.email || "").toLowerCase().includes(searchValue) ||
            (user.phone || "").toLowerCase().includes(searchValue)
        );
    });

    displayPatients(filteredPatients);
});

// Add or edit patient
patientForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const patientId = document.getElementById("patientId").value;

    const fullName = document.getElementById("fullName").value.trim();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    const phone = document.getElementById("phone").value.trim();

    // Patient data including User fields
    const patientData = {
        fullName,
        phone,
        dateOfBirth: document.getElementById("dateOfBirth").value,
        gender: document.getElementById("gender").value,
        bloodGroup: document.getElementById("bloodGroup").value,
        address: document.getElementById("address").value.trim(),
        emergencyContact: document.getElementById("emergencyContact").value.trim(),
        medicalHistory: document.getElementById("medicalHistory").value.trim()
    };

    const saveButton = document.getElementById("savePatientBtn");

    try {
        saveButton.disabled = true;
        saveButton.textContent = "Saving...";

        if (patientId) {
            // Update existing patient
            const response = await fetch(`${API_URL}/patients/${patientId}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify(patientData)
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Patient update failed");
            }

            showMessage("Patient updated successfully!", true);

        } else {
            // Create patient user account
            const registerResponse = await fetch(`${API_URL}/auth/register`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    fullName,
                    email,
                    password,
                    phone
                })
            });

            const registerData = await registerResponse.json();

            if (!registerResponse.ok) {
                throw new Error(registerData.message || "Patient registration failed");
            }

            const userId = registerData.user.id;

            // Create patient profile
            const patientResponse = await fetch(`${API_URL}/patients`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({
                    user: userId,
                    ...patientData
                })
            });

            const patientResult = await patientResponse.json();

            if (!patientResponse.ok) {
                throw new Error(patientResult.message || "Patient profile creation failed");
            }

            showMessage("Patient added successfully!", true);
        }

        closeModal();
        await loadPatients();

    } catch (error) {
        showMessage(error.message);

    } finally {
        saveButton.disabled = false;
        saveButton.textContent = patientId ? "Update Patient" : "Save Patient";
    }
});

// Edit patient
function editPatient(patient) {
    const user = patient.user || {};

    patientForm.reset();

    document.getElementById("patientId").value = patient._id;
    document.getElementById("fullName").value = user.fullName || "";
    document.getElementById("email").value = user.email || "";
    document.getElementById("phone").value = user.phone || "";

    document.getElementById("email").disabled = true;

    document.getElementById("passwordGroup").style.display = "none";
    document.getElementById("password").required = false;

    document.getElementById("dateOfBirth").value =
        patient.dateOfBirth
            ? new Date(patient.dateOfBirth).toISOString().split("T")[0]
            : "";

    document.getElementById("gender").value = patient.gender || "";
    document.getElementById("bloodGroup").value = patient.bloodGroup || "";
    document.getElementById("address").value = patient.address || "";
    document.getElementById("emergencyContact").value =
        patient.emergencyContact || "";
    document.getElementById("medicalHistory").value =
        patient.medicalHistory || "";

    modalTitle.textContent = "Edit Patient";
    document.getElementById("savePatientBtn").textContent = "Update Patient";

    patientModal.style.display = "flex";
}

// Delete patient
async function deletePatient(patientId) {
    const confirmed = confirm(
        "Are you sure you want to delete this patient? This will also delete the patient user account."
    );

    if (!confirmed) return;

    try {
        const response = await fetch(`${API_URL}/patients/${patientId}`, {
            method: "DELETE",
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Patient deletion failed");
        }

        showMessage("Patient deleted successfully!", true);
        await loadPatients();

    } catch (error) {
        showMessage(error.message);
    }
}

// Initial load
loadPatients();
