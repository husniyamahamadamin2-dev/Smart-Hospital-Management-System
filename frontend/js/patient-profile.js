const token = localStorage.getItem("token");
const user = JSON.parse(localStorage.getItem("user") || "null");

// Check patient login
if (!token || !user || user.role !== "patient") {
    window.location.href = "login.html";
}

// HTML elements
const editProfileBtn = document.getElementById("editProfileBtn");
const editProfileForm = document.getElementById("editProfileForm");
const cancelEditBtn = document.getElementById("cancelEditBtn");
const profileMessage = document.getElementById("profileMessage");
const saveProfileBtn = document.getElementById("saveProfileBtn");

// Input fields
const editDateOfBirth = document.getElementById("editDateOfBirth");
const editGender = document.getElementById("editGender");
const editAddress = document.getElementById("editAddress");
const editEmergencyContact = document.getElementById("editEmergencyContact");

// Store current patient information
let currentPatient = null;

// Display date without timezone conversion
function formatDate(dateValue) {
    if (!dateValue) return "Not available";

    const datePart = dateValue.split("T")[0];
    const [year, month, day] = datePart.split("-");

    return `${day}/${month}/${year}`;
}

// Display logged-in patient's profile
async function loadPatientProfile() {
    try {
        const response = await fetch(
            "http://localhost:5000/api/patients/my-profile",
            {
                method: "GET",
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Failed to load profile");
        }

        const patient = data.patient;
        currentPatient = patient;

        document.getElementById("fullName").textContent =
            patient.user?.fullName || user.fullName || "Not available";

        document.getElementById("email").textContent =
            patient.user?.email || user.email || "Not available";

        document.getElementById("phone").textContent =
            patient.user?.phone || user.phone || "Not available";

        // Correct Date of Birth display
        document.getElementById("dateOfBirth").textContent =
            formatDate(patient.dateOfBirth);

        document.getElementById("gender").textContent =
            patient.gender || "Not available";

        document.getElementById("bloodGroup").textContent =
            patient.bloodGroup || "Not available";

        document.getElementById("address").textContent =
            patient.address || "Not available";

        document.getElementById("emergencyContact").textContent =
            patient.emergencyContact || "Not available";

    } catch (error) {
        console.error("Profile Error:", error);
        alert(error.message);
    }
}

// Open edit form and fill existing information
editProfileBtn.addEventListener("click", () => {
    if (!currentPatient) {
        alert("Please wait until your profile loads.");
        return;
    }

    editDateOfBirth.value = currentPatient.dateOfBirth
        ? currentPatient.dateOfBirth.split("T")[0]
        : "";

    editGender.value = currentPatient.gender || "";
    editAddress.value = currentPatient.address || "";
    editEmergencyContact.value = currentPatient.emergencyContact || "";

    profileMessage.textContent = "";
    profileMessage.className = "";

    editProfileForm.hidden = false;
    editProfileForm.scrollIntoView({ behavior: "smooth" });
});

// Cancel editing
cancelEditBtn.addEventListener("click", () => {
    editProfileForm.hidden = true;
    profileMessage.textContent = "";
});

// Save updated profile
editProfileForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const updatedProfile = {
        dateOfBirth: editDateOfBirth.value,
        gender: editGender.value,
        address: editAddress.value.trim(),
        emergencyContact: editEmergencyContact.value.trim()
    };

    try {
        saveProfileBtn.disabled = true;
        saveProfileBtn.textContent = "Saving...";

        profileMessage.textContent = "";

        const response = await fetch(
            "http://localhost:5000/api/patients/my-profile",
            {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify(updatedProfile)
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Profile update failed");
        }

        profileMessage.textContent = "Profile updated successfully!";
        profileMessage.className = "success-message";

        // Reload updated profile from database
        await loadPatientProfile();

        // Close form
        editProfileForm.hidden = true;

        alert("Your profile has been updated successfully!");

    } catch (error) {
        console.error("Update Error:", error);

        profileMessage.textContent = error.message;
        profileMessage.className = "error-message";

    } finally {
        saveProfileBtn.disabled = false;
        saveProfileBtn.textContent = "Save Changes";
    }
});

// Logout
const logoutBtn = document.getElementById("logoutBtn");

if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        window.location.href = "login.html";
    });
}

// Load profile when page opens
if (token && user && user.role === "patient") {
    loadPatientProfile();
}