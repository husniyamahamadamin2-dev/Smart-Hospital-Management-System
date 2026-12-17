
const API_URL = "http://localhost:5000/api/auth";

// Get form elements
const changePasswordForm = document.getElementById("changePasswordForm");

const currentPassword = document.getElementById("currentPassword");
const newPassword = document.getElementById("newPassword");
const confirmPassword = document.getElementById("confirmPassword");

const passwordMessage = document.getElementById("passwordMessage");
const changePasswordBtn = document.getElementById("changePasswordBtn");
const logoutBtn = document.getElementById("logoutBtn");

// Check login status
const token = localStorage.getItem("token");
const user = JSON.parse(localStorage.getItem("user") || "null");

// Redirect if not logged in
if (!token || !user || user.role !== "patient") {
    window.location.href = "login.html";
}

// Display patient name
const patientName = document.getElementById("patientName");

if (patientName && user) {
    patientName.textContent = user.fullName;
}

// Change Password Form
changePasswordForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const current = currentPassword.value;
    const newPass = newPassword.value;
    const confirmPass = confirmPassword.value;

    passwordMessage.textContent = "";
    passwordMessage.className = "";

    // Check password length
    if (newPass.length < 8) {
        passwordMessage.textContent =
            "New password must be at least 8 characters.";

        passwordMessage.className = "error";
        return;
    }

    // Check password confirmation
    if (newPass !== confirmPass) {
        passwordMessage.textContent =
            "New password and confirm password do not match.";

        passwordMessage.className = "error";
        return;
    }

    // Prevent using the same password
    if (current === newPass) {
        passwordMessage.textContent =
            "New password must be different from current password.";

        passwordMessage.className = "error";
        return;
    }

    try {
        changePasswordBtn.disabled = true;
        changePasswordBtn.textContent = "Changing Password...";

        const response = await fetch(`${API_URL}/change-password`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify({
                currentPassword: current,
                newPassword: newPass,
                confirmPassword: confirmPass
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Password change failed.");
        }

        passwordMessage.textContent = data.message;
        passwordMessage.className = "success";

        changePasswordForm.reset();

        // Clear login session because user must log in again
        localStorage.removeItem("token");
        localStorage.removeItem("user");

        changePasswordBtn.textContent = "Password Changed";

        setTimeout(() => {
            window.location.href = "login.html";
        }, 2000);

    } catch (error) {
        passwordMessage.textContent = error.message;
        passwordMessage.className = "error";

        changePasswordBtn.disabled = false;
        changePasswordBtn.textContent = "Change Password";
    }
});

// Logout
if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");

        window.location.href = "login.html";
    });
}
