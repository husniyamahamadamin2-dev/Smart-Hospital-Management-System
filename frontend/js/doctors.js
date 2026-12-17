
const API_URL = "http://localhost:5000/api/doctors";

// HTML Elements
const tableBody = document.getElementById("doctorsTableBody");
const message = document.getElementById("message");

const addDoctorBtn = document.getElementById("addDoctorBtn");
const doctorModal = document.getElementById("doctorModal");
const doctorForm = document.getElementById("doctorForm");

const modalTitle = document.getElementById("modalTitle");
const closeModalBtn = document.getElementById("closeModalBtn");
const cancelBtn = document.getElementById("cancelBtn");
const saveDoctorBtn = document.getElementById("saveDoctorBtn");
const passwordGroup = document.getElementById("passwordGroup");

// Form fields
const fullNameInput = document.getElementById("fullName");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const phoneInput = document.getElementById("phone");
const specializationInput = document.getElementById("specialization");
const qualificationInput = document.getElementById("qualification");
const experienceInput = document.getElementById("experience");
const consultationFeeInput = document.getElementById("consultationFee");
const bioInput = document.getElementById("bio");

let editingDoctorId = null;

// Get authentication token
const getToken = () => {
    return localStorage.getItem("token");
};

// Display message
const showMessage = (text, type = "error") => {
    message.textContent = text;
    message.style.color =
        type === "success" ? "#218838" : "#e74c3c";
};

// API request helper
const apiRequest = async (url, options = {}) => {
    const token = getToken();

    if (!token) {
        window.location.href = "login.html";
        throw new Error("Please login as Admin first.");
    }

    const response = await fetch(url, {
        ...options,
        headers: {
            ...(options.body ? {
                "Content-Type": "application/json"
            } : {}),
            Authorization: `Bearer ${token}`,
            ...options.headers
        }
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Something went wrong.");
    }

    return data;
};

// Create table cell
const createCell = (text) => {
    const td = document.createElement("td");
    td.textContent = text;
    return td;
};

// Load all doctors
const loadDoctors = async () => {
    try {
        tableBody.innerHTML = `
            <tr>
                <td colspan="6">Loading doctors...</td>
            </tr>
        `;

        const data = await apiRequest(API_URL);

        tableBody.innerHTML = "";

        if (!data.doctors || data.doctors.length === 0) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="6">No doctors found.</td>
                </tr>
            `;
            return;
        }

        data.doctors.forEach((doctor) => {
            const row = document.createElement("tr");

            const name = doctor.user?.fullName || "N/A";
            const email = doctor.user?.email || "N/A";
            const specialization = doctor.specialization || "N/A";
            const experience = doctor.experience ?? 0;

            const availability = doctor.isAvailable
                ? "Available"
                : "Unavailable";

            row.appendChild(createCell(name));
            row.appendChild(createCell(email));
            row.appendChild(createCell(specialization));
            row.appendChild(createCell(`${experience} years`));
            row.appendChild(createCell(availability));

            const actionsCell = document.createElement("td");

            const editButton = document.createElement("button");
            editButton.textContent = "Edit";
            editButton.className = "edit-btn";
            editButton.type = "button";

            editButton.addEventListener("click", () => {
                editDoctor(doctor);
            });

            const deleteButton = document.createElement("button");
            deleteButton.textContent = "Delete";
            deleteButton.className = "delete-btn";
            deleteButton.type = "button";

            deleteButton.addEventListener("click", () => {
                deleteDoctor(doctor._id);
            });

            actionsCell.appendChild(editButton);
            actionsCell.appendChild(deleteButton);

            row.appendChild(actionsCell);
            tableBody.appendChild(row);
        });

    } catch (error) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="6">Unable to load doctors.</td>
            </tr>
        `;

        showMessage(error.message);
    }
};

// Open modal
const openModal = () => {
    doctorModal.classList.add("show");
    doctorModal.setAttribute("aria-hidden", "false");
};

// Close modal
const closeModal = () => {
    doctorModal.classList.remove("show");
    doctorModal.setAttribute("aria-hidden", "true");

    doctorForm.reset();
    editingDoctorId = null;

    fullNameInput.readOnly = false;
    emailInput.readOnly = false;
    phoneInput.readOnly = false;

    passwordGroup.style.display = "block";
    passwordInput.required = true;

    modalTitle.textContent = "Add New Doctor";
    saveDoctorBtn.textContent = "Save Doctor";
};

// Open Add Doctor form
addDoctorBtn.addEventListener("click", () => {
    doctorForm.reset();

    editingDoctorId = null;

    fullNameInput.readOnly = false;
    emailInput.readOnly = false;
    phoneInput.readOnly = false;

    passwordGroup.style.display = "block";
    passwordInput.required = true;

    modalTitle.textContent = "Add New Doctor";
    saveDoctorBtn.textContent = "Save Doctor";

    showMessage("");

    openModal();
});

// Close modal buttons
closeModalBtn.addEventListener("click", closeModal);
cancelBtn.addEventListener("click", closeModal);

// Close modal when clicking outside
doctorModal.addEventListener("click", (event) => {
    if (event.target === doctorModal) {
        closeModal();
    }
});

// Close modal with Escape key
document.addEventListener("keydown", (event) => {
    if (
        event.key === "Escape" &&
        doctorModal.classList.contains("show")
    ) {
        closeModal();
    }
});

// Add or Update Doctor
doctorForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const isEditing = Boolean(editingDoctorId);

    const doctorData = {
        fullName: fullNameInput.value.trim(),
        email: emailInput.value.trim(),
        phone: phoneInput.value.trim(),
        specialization: specializationInput.value.trim(),
        qualification: qualificationInput.value.trim(),
        experience: Number(experienceInput.value),
        consultationFee: Number(consultationFeeInput.value),
        bio: bioInput.value.trim()
    };

    if (
        !doctorData.fullName ||
        !doctorData.email ||
        !doctorData.phone ||
        !doctorData.specialization ||
        !doctorData.qualification ||
        !Number.isFinite(doctorData.experience) ||
        doctorData.experience < 0 ||
        !Number.isFinite(doctorData.consultationFee) ||
        doctorData.consultationFee < 0
    ) {
        alert("Please enter valid doctor information.");
        return;
    }

    let url = API_URL;
    let method = "POST";

    if (isEditing) {
        url = `${API_URL}/${editingDoctorId}`;
        method = "PUT";
    } else {
        doctorData.password = passwordInput.value;

        if (!doctorData.password) {
            alert("Please enter a password.");
            return;
        }

        if (doctorData.password.length < 8) {
            alert("Password must contain at least 8 characters.");
            return;
        }
    }

    try {
        saveDoctorBtn.disabled = true;
        saveDoctorBtn.textContent = "Saving...";

        const data = await apiRequest(url, {
            method,
            body: JSON.stringify(doctorData)
        });

        closeModal();

        showMessage(
            data.message || (
                isEditing
                    ? "Doctor updated successfully!"
                    : "Doctor registered successfully!"
            ),
            "success"
        );

        await loadDoctors();

    } catch (error) {
        alert(error.message);

    } finally {
        saveDoctorBtn.disabled = false;
        saveDoctorBtn.textContent = editingDoctorId
            ? "Update Doctor"
            : "Save Doctor";
    }
});

// Edit Doctor
const editDoctor = (doctor) => {
    editingDoctorId = doctor._id;

    fullNameInput.value = doctor.user?.fullName || "";
    emailInput.value = doctor.user?.email || "";
    phoneInput.value = doctor.user?.phone || "";

    // Allow editing these fields
    fullNameInput.readOnly = false;
    emailInput.readOnly = false;
    phoneInput.readOnly = false;

    passwordGroup.style.display = "none";
    passwordInput.required = false;

    specializationInput.value = doctor.specialization || "";
    qualificationInput.value = doctor.qualification || "";
    experienceInput.value = doctor.experience ?? 0;
    consultationFeeInput.value = doctor.consultationFee ?? 0;
    bioInput.value = doctor.bio || "";

    modalTitle.textContent = "Edit Doctor";
    saveDoctorBtn.textContent = "Update Doctor";

    showMessage("");

    openModal();
};

// Delete Doctor
const deleteDoctor = async (id) => {
    const confirmed = confirm(
        "Are you sure you want to delete this doctor?"
    );

    if (!confirmed) return;

    try {
        const data = await apiRequest(`${API_URL}/${id}`, {
            method: "DELETE"
        });

        showMessage(
            data.message || "Doctor deleted successfully!",
            "success"
        );

        await loadDoctors();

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
