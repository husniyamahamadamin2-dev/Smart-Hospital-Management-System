
const API_URL = "http://localhost:5000/api/doctors";

const tableBody = document.getElementById("doctorsTableBody");
const message = document.getElementById("message");
const addDoctorBtn = document.getElementById("addDoctorBtn");

// Get authentication token
const getToken = () => {
    return localStorage.getItem("token");
};

// Load all doctors
const loadDoctors = async () => {
    try {
        const token = getToken();

        if (!token) {
            window.location.href = "login.html";
            return;
        }

        const response = await fetch(API_URL, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Failed to load doctors");
        }

        tableBody.innerHTML = "";

        if (data.doctors.length === 0) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="6">No doctors found.</td>
                </tr>
            `;
            return;
        }

        data.doctors.forEach(doctor => {
            const row = document.createElement("tr");

            const name = doctor.user?.fullName || "N/A";
            const email = doctor.user?.email || "N/A";
            const specialization = doctor.specialization || "N/A";
            const experience = doctor.experience ?? 0;
            const availability = doctor.isAvailable ? "Available" : "Unavailable";

            row.innerHTML = `
                <td>${name}</td>
                <td>${email}</td>
                <td>${specialization}</td>
                <td>${experience} years</td>
                <td>${availability}</td>
                <td>
                    <button class="edit-btn"
                        onclick="editDoctor('${doctor._id}')">
                        Edit
                    </button>

                    <button class="delete-btn"
                        onclick="deleteDoctor('${doctor._id}')">
                        Delete
                    </button>
                </td>
            `;

            tableBody.appendChild(row);
        });

    } catch (error) {
        message.textContent = error.message;
    }
};

// Add new doctor
addDoctorBtn.addEventListener("click", async () => {
    const fullName = prompt("Enter doctor's full name:");
    if (!fullName) return;

    const email = prompt("Enter doctor's email:");
    if (!email) return;

    const password = prompt("Enter temporary password:");
    if (!password) return;

    const phone = prompt("Enter phone number:");
    if (!phone) return;

    const specialization = prompt("Enter specialization:");
    if (!specialization) return;

    const qualification = prompt("Enter qualification:");
    if (!qualification) return;

    const experience = Number(prompt("Enter years of experience:"));
    if (!Number.isFinite(experience) || experience < 0) {
        alert("Enter a valid experience number.");
        return;
    }

    const consultationFee = Number(prompt("Enter consultation fee:"));
    if (!Number.isFinite(consultationFee) || consultationFee < 0) {
        alert("Enter a valid consultation fee.");
        return;
    }

    const bio = prompt("Enter doctor's bio (optional):") || "";

    try {
        const response = await fetch(API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${getToken()}`
            },
            body: JSON.stringify({
                fullName,
                email,
                password,
                phone,
                specialization,
                qualification,
                experience,
                consultationFee,
                bio
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Doctor registration failed");
        }

        alert("Doctor registered successfully!");
        loadDoctors();

    } catch (error) {
        alert(error.message);
    }
});

// Edit doctor
window.editDoctor = async (id) => {
    const specialization = prompt("Enter new specialization:");
    if (!specialization) return;

    const qualification = prompt("Enter new qualification:");
    if (!qualification) return;

    const experience = Number(prompt("Enter new experience:"));
    if (!Number.isFinite(experience) || experience < 0) return;

    const consultationFee = Number(prompt("Enter new consultation fee:"));
    if (!Number.isFinite(consultationFee) || consultationFee < 0) return;

    const bio = prompt("Enter new bio:") || "";

    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${getToken()}`
            },
            body: JSON.stringify({
                specialization,
                qualification,
                experience,
                consultationFee,
                bio
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Doctor update failed");
        }

        alert("Doctor updated successfully!");
        loadDoctors();

    } catch (error) {
        alert(error.message);
    }
};

// Delete doctor
window.deleteDoctor = async (id) => {
    const confirmed = confirm(
        "Are you sure you want to delete this doctor?"
    );

    if (!confirmed) return;

    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: "DELETE",
            headers: {
                Authorization: `Bearer ${getToken()}`
            }
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Doctor deletion failed");
        }

        alert("Doctor deleted successfully!");
        loadDoctors();

    } catch (error) {
        alert(error.message);
    }
};

// Logout
document.getElementById("logoutBtn").addEventListener("click", () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "login.html";
});

// Load doctors when page opens
loadDoctors();
