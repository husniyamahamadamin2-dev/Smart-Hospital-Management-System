
const API_URL = "http://localhost:5000/api";
const patientsTableBody = document.getElementById("patientsTableBody");
const message = document.getElementById("message");
const addPatientBtn = document.getElementById("addPatientBtn");

const getToken = () => localStorage.getItem("token");

// Load all patients
async function loadPatients() {
    try {
        const token = getToken();

        if (!token) {
            window.location.href = "login.html";
            return;
        }

        const response = await fetch(`${API_URL}/patients`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Failed to load patients");
        }

        patientsTableBody.innerHTML = "";

        if (!data.patients || data.patients.length === 0) {
            patientsTableBody.innerHTML =
                `<tr><td colspan="6">No patients found.</td></tr>`;
            return;
        }

        data.patients.forEach(patient => {
            const row = document.createElement("tr");

            const values = [
                patient.user?.fullName || "N/A",
                patient.user?.email || "N/A",
                patient.user?.phone || "N/A",
                patient.gender || "N/A",
                patient.bloodGroup || "N/A"
            ];

            values.forEach(value => {
                const cell = document.createElement("td");
                cell.textContent = value;
                row.appendChild(cell);
            });

            const actionsCell = document.createElement("td");

            const editButton = document.createElement("button");
            editButton.textContent = "Edit";
            editButton.className = "edit-btn";
            editButton.addEventListener("click", () => editPatient(patient._id));

            const deleteButton = document.createElement("button");
            deleteButton.textContent = "Delete";
            deleteButton.className = "delete-btn";
            deleteButton.addEventListener("click", () => deletePatient(patient._id));

            actionsCell.append(editButton, deleteButton);
            row.appendChild(actionsCell);

            patientsTableBody.appendChild(row);
        });

    } catch (error) {
        message.textContent = error.message;
    }
}

// Add a new patient
addPatientBtn.addEventListener("click", async () => {
    const fullName = prompt("Enter patient's full name:");
    if (!fullName) return;

    const email = prompt("Enter patient's email:");
    if (!email) return;

    const password = prompt("Enter patient's temporary password (minimum 8 characters):");
    if (!password) return;

    const phone = prompt("Enter patient's phone number:");
    if (!phone) return;

    const dateOfBirth = prompt("Enter date of birth (YYYY-MM-DD):");
    if (!dateOfBirth) return;

    const gender = prompt("Enter gender (Male/Female/Other):");
    if (!gender) return;

    const bloodGroup = prompt("Enter blood group (e.g. O+, A+, B+, AB+):") || "";

    const address = prompt("Enter address:") || "";
    const emergencyContact = prompt("Enter emergency contact:") || "";
    const medicalHistory = prompt("Enter medical history (optional):") || "";

    try {
        const token = getToken();

        // First create patient user account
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
            throw new Error(registerData.message || "Patient account creation failed");
        }

        const userId = registerData.user.id;

        // Then create patient profile
        const profileResponse = await fetch(`${API_URL}/patients`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`
            },
            body: JSON.stringify({
                user: userId,
                dateOfBirth,
                gender,
                bloodGroup,
                address,
                emergencyContact,
                medicalHistory
            })
        });

        const profileData = await profileResponse.json();

        if (!profileResponse.ok) {
            throw new Error(profileData.message || "Patient profile creation failed");
        }

        alert("Patient registered successfully!");
        loadPatients();

    } catch (error) {
        alert(error.message);
    }
});

// Edit patient information
async function editPatient(id) {
    const dateOfBirth = prompt("Enter new date of birth (YYYY-MM-DD):");
    if (!dateOfBirth) return;

    const gender = prompt("Enter new gender (Male/Female/Other):");
    if (!gender) return;

    const bloodGroup = prompt("Enter new blood group:");
    if (bloodGroup === null) return;

    const address = prompt("Enter new address:");
    if (address === null) return;

    const emergencyContact = prompt("Enter new emergency contact:");
    if (emergencyContact === null) return;

    const medicalHistory = prompt("Enter new medical history:");
    if (medicalHistory === null) return;

    try {
        const response = await fetch(`${API_URL}/patients/${id}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${getToken()}`
            },
            body: JSON.stringify({
                dateOfBirth,
                gender,
                bloodGroup,
                address,
                emergencyContact,
                medicalHistory
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Patient update failed");
        }

        alert("Patient updated successfully!");
        loadPatients();

    } catch (error) {
        alert(error.message);
    }
}

// Delete patient
async function deletePatient(id) {
    const confirmed = confirm(
        "Are you sure you want to delete this patient and their user account?"
    );

    if (!confirmed) return;

    try {
        const response = await fetch(`${API_URL}/patients/${id}`, {
            method: "DELETE",
            headers: {
                Authorization: `Bearer ${getToken()}`
            }
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Patient deletion failed");
        }

        alert("Patient deleted successfully!");
        loadPatients();

    } catch (error) {
        alert(error.message);
    }
}

// Logout
document.getElementById("logoutBtn").addEventListener("click", () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "login.html";
});

// Start
loadPatients();
