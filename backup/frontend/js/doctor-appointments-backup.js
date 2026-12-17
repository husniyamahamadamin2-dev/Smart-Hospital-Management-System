
const API_URL = "http://localhost:5000/api";

const token = localStorage.getItem("token");
const user = JSON.parse(localStorage.getItem("user") || "{}");

const tableBody = document.getElementById("appointmentsTableBody");
const doctorName = document.getElementById("doctorName");

// Check authentication
if (!token || user.role !== "doctor") {
    alert("Please login as a doctor.");
    window.location.href = "login.html";
}

// Display doctor name
doctorName.textContent = user.fullName || "Doctor";

// Load doctor's appointments
async function loadAppointments() {
    try {
        const response = await fetch(
            `${API_URL}/appointments/doctor/my`,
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
                    <td colspan="6">No appointments assigned to you.</td>
                </tr>
            `;
            return;
        }

        appointments.forEach((appointment) => {
            const patientName =
                appointment.patient?.user?.fullName ||
                appointment.patient?.fullName ||
                "Unknown Patient";

            const date = appointment.appointmentDate
                ? new Date(appointment.appointmentDate).toLocaleDateString()
                : "N/A";

            const time = appointment.appointmentTime || "N/A";
            const reason = appointment.reason || "N/A";
            const status = appointment.status || "Pending";

            const row = document.createElement("tr");

            row.innerHTML = `
                <td>${patientName}</td>
                <td>${date}</td>
                <td>${time}</td>
                <td>${reason}</td>
                <td>
                    <span class="status ${status}">
                        ${status}
                    </span>
                </td>
                <td>
                    <select class="action-select"
                        data-id="${appointment._id}"
                        ${status === "Completed" || status === "Cancelled" ? "disabled" : ""}>
                        <option value="">Change Status</option>
                        <option value="Approved">Approve</option>
                        <option value="Completed">Complete</option>
                    </select>
                </td>
            `;

            tableBody.appendChild(row);
        });

        // Handle status changes
        document.querySelectorAll(".action-select").forEach((select) => {
            select.addEventListener("change", async function () {
                const appointmentId = this.dataset.id;
                const newStatus = this.value;

                if (!newStatus) return;

                await updateAppointmentStatus(
                    appointmentId,
                    newStatus
                );
            });
        });

    } catch (error) {
        console.error("Appointments Error:", error);

        tableBody.innerHTML = `
            <tr>
                <td colspan="6">${error.message}</td>
            </tr>
        `;
    }
}

// Update appointment status
async function updateAppointmentStatus(id, status) {
    try {
        const response = await fetch(
            `${API_URL}/appointments/${id}`,
            {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({ status })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Failed to update appointment");
        }

        alert("Appointment status updated successfully!");

        loadAppointments();

    } catch (error) {
        alert(error.message);
        loadAppointments();
    }
}

// Logout
document.getElementById("logoutBtn").addEventListener("click", () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "login.html";
});

// Start
if (token && user.role === "doctor") {
    loadAppointments();
}
