
const API_URL = "http://localhost:5000/api/auth";

// Login form
const loginForm = document.getElementById("loginForm");
const message = document.getElementById("message");
const loginBtn = document.getElementById("loginBtn");

loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    try {
        loginBtn.disabled = true;
        loginBtn.textContent = "Logging in...";
        message.textContent = "";

        const response = await fetch(`${API_URL}/login`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                email,
                password
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Login failed");
        }

        // Save authentication information
        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));

        message.style.color = "green";
        message.textContent = "Login successful! Opening dashboard...";

        // Redirect based on user role
        if (data.user.role === "admin") {
            window.location.href = "index.html";

        } else if (data.user.role === "doctor") {
            window.location.href = "doctor-dashboard.html";

        } else if (data.user.role === "patient") {
            window.location.href = "patient-dashboard.html";

        } else {
            throw new Error("Unknown user role.");
        }

    } catch (error) {
        message.style.color = "#e74c3c";
        message.textContent = error.message;

        // Remove invalid login information
        localStorage.removeItem("token");
        localStorage.removeItem("user");

    } finally {
        loginBtn.disabled = false;
        loginBtn.textContent = "Login";
    }
});
