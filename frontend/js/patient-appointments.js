
const API_URL = "http://localhost:5000/api";

const token = localStorage.getItem("token");
const user = JSON.parse(localStorage.getItem("user") || "null");

const tableBody = document.getElementById("appointmentsTableBody");
const bookingForm = document.getElementById("bookingForm");
const bookingContainer = document.getElementById("bookingFormContainer");
const showBookingBtn = document.getElementById("showBookingForm");
const closeBookingBtn = document.getElementById("closeBookingForm");
const doctorSelect = document.getElementById("doctor");
const dateInput = document.getElementById("appointmentDate");
const bookingMessage = document.getElementById("bookingMessage");
const submitBookingBtn = document.getElementById("submitBookingBtn");

// Check patient authentication
if (!token || !user || user.role !== "patient") {
    window.location.href = "login.html";
}

// Set minimum appointment date to today
const today = new Date();
const localToday =
    today.getFullYear() + "-" +
    String(today.getMonth() + 1).padStart(2, "0") + "-" +
    String(today.getDate()).padStart(2, "0");

dateInput.min = localToday;

// Load patient appointments
async function loadAppointments() {
    try {
        const response = await fetch(`${API_URL}/appointments/my`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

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

// Load doctors from backend
async function loadDoctors() {
    try {
        doctorSelect.innerHTML = `
            <option value="">Loading doctors...</option>
        `;

        const response = await fetch(`${API_URL}/doctors`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Failed to load doctors");
        }

        const doctors = Array.isArray(data)
            ? data
            : data.doctors || [];

        doctorSelect.innerHTML = `
            <option value="">Choose a doctor</option>
        `;

        if (doctors.length === 0) {
            doctorSelect.innerHTML = `
                <option value="">No doctors available</option>
            `;
            return;
        }

        doctors.forEach((doctor) => {
            const option = document.createElement("option");

            option.value = doctor._id;

            const doctorName =
                doctor.user?.fullName || "Unknown Doctor";

            const specialization =
                doctor.specialization || "General";

            option.textContent =
                `${doctorName} - ${specialization}`;

            doctorSelect.appendChild(option);
        });

    } catch (error) {
        console.error("Doctors Error:", error);

        doctorSelect.innerHTML = `
            <option value="">Unable to load doctors</option>
        `;

        bookingMessage.textContent =
            "Unable to load doctors. Please try again.";
    }
}

// Show booking form
showBookingBtn.addEventListener("click", () => {
    bookingContainer.hidden = false;
    bookingMessage.textContent = "";
    loadDoctors();
});

// Close booking form
closeBookingBtn.addEventListener("click", () => {
    bookingContainer.hidden = true;
    bookingForm.reset();
    bookingMessage.textContent = "";
});

// Submit appointment
bookingForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const doctor = doctorSelect.value;
    const appointmentDate = dateInput.value;
    const appointmentTime =
        document.getElementById("appointmentTime").value;
    const reason =
        document.getElementById("reason").value.trim();

    if (!doctor || !appointmentDate || !appointmentTime || !reason) {
        bookingMessage.textContent =
            "Please complete all fields.";
        return;
    }

    if (appointmentDate < localToday) {
        bookingMessage.textContent =
            "Please select today or a future date.";
        return;
    }

    try {
        submitBookingBtn.disabled = true;
        submitBookingBtn.textContent = "Submitting...";

        bookingMessage.textContent = "";

        const response = await fetch(`${API_URL}/appointments`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`
            },
            body: JSON.stringify({
                doctor,
                appointmentDate,
                appointmentTime,
                reason
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.message || "Failed to book appointment"
            );
        }

        bookingMessage.textContent =
            data.message || "Appointment booked successfully!";

        bookingForm.reset();
        bookingContainer.hidden = true;

        await loadAppointments();

        alert("Appointment request submitted successfully!");

    } catch (error) {
        console.error("Booking Error:", error);

        bookingMessage.textContent = error.message;

    } finally {
        submitBookingBtn.disabled = false;
        submitBookingBtn.textContent = "Submit Appointment";
    }
});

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
