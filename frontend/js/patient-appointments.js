
const token = localStorage.getItem("token");
const user = JSON.parse(localStorage.getItem("user") || "null");

const tableBody = document.getElementById("appointmentsTableBody");

// Check patient authentication
if (!token || !user || user.role !== "patient") {
    window.location.href = "login.html";
}

// Load patient appointments
async function loadAppointments() {
    try {
        const response = await fetch(
            "http://localhost:5000/api/appointments/my",
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Failed to load appointments");
        }

        const appointments = Array.isArray(data)
            ? data
            : data.appointments || [];

        tableBody.innerHTML = "";

        if (appointments.length === 0) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="6">No appointments found.</td>
                </tr>
            `;
            return;
        }

        appointments.forEach((appointment) => {
            const doctor = appointment.doctor?.user || {};

            const row = document.createElement("tr");

            const values = [
                doctor.fullName || "Unknown Doctor",
                appointment.doctor?.specialization || "Not specified",
                appointment.appointmentDate
                    ? new Date(appointment.appointmentDate).toLocaleDateString()
                    : "Not specified",
                appointment.appointmentTime || "Not specified",
                appointment.reason || "Not specified",
                appointment.status || "Pending"
            ];

            values.forEach((value) => {
                const cell = document.createElement("td");
                cell.textContent = value;
                row.appendChild(cell);
            });

            tableBody.appendChild(row);
        });

    } catch (error) {
        console.error("Appointments Error:", error);

        tableBody.innerHTML = `
            <tr>
                <td colspan="6">Unable to load appointments.</td>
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
    loadAppointments();
}
