
const API_URL = "http://localhost:5000/api";

const token = localStorage.getItem("token");

const appointmentsTableBody = document.getElementById(
    "appointmentsTableBody"
);

const addAppointmentBtn = document.getElementById(
    "addAppointmentBtn"
);

const message = document.getElementById("message");

// Check admin login
if (!token) {
    window.location.href = "login.html";
}

// Show message
function showMessage(text, success = true) {
    message.textContent = text;
    message.style.color = success ? "green" : "red";
}

// Get patient and doctor names
function getPatientName(appointment) {
    return appointment.patient?.user?.fullName || "Unknown Patient";
}

function getDoctorName(appointment) {
    return appointment.doctor?.user?.fullName || "Unknown Doctor";
}

// Load all appointments
async function loadAppointments() {
    try {
        const response = await fetch(`${API_URL}/appointments`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Failed to load appointments");
        }

        appointmentsTableBody.innerHTML = "";

        if (!data.appointments || data.appointments.length === 0) {
            appointmentsTableBody.innerHTML = `
                <tr>
                    <td colspan="7">No appointments found.</td>
                </tr>
            `;
            return;
        }

        data.appointments.forEach(appointment => {
            const row = document.createElement("tr");

            const patientCell = document.createElement("td");
            patientCell.textContent = getPatientName(appointment);

            const doctorCell = document.createElement("td");
            doctorCell.textContent = getDoctorName(appointment);

            const dateCell = document.createElement("td");
            dateCell.textContent = new Date(
                appointment.appointmentDate
            ).toLocaleDateString();

            const timeCell = document.createElement("td");
            timeCell.textContent = appointment.appointmentTime;

            const reasonCell = document.createElement("td");
            reasonCell.textContent = appointment.reason;

            const statusCell = document.createElement("td");
            const statusSpan = document.createElement("span");

            statusSpan.textContent = appointment.status;
            statusSpan.className = `status ${appointment.status}`;

            statusCell.appendChild(statusSpan);

            const actionsCell = document.createElement("td");

            const editButton = document.createElement("button");
            editButton.textContent = "Edit";
            editButton.className = "action-btn edit-btn";
            editButton.addEventListener("click", () => {
                updateAppointment(appointment._id, appointment.status);
            });

            const cancelButton = document.createElement("button");
            cancelButton.textContent = "Cancel";
            cancelButton.className = "action-btn cancel-btn";
            cancelButton.disabled =
                appointment.status === "Completed" ||
                appointment.status === "Cancelled";

            cancelButton.addEventListener("click", () => {
                cancelAppointment(appointment._id);
            });

            actionsCell.appendChild(editButton);
            actionsCell.appendChild(cancelButton);

            row.appendChild(patientCell);
            row.appendChild(doctorCell);
            row.appendChild(dateCell);
            row.appendChild(timeCell);
            row.appendChild(reasonCell);
            row.appendChild(statusCell);
            row.appendChild(actionsCell);

            appointmentsTableBody.appendChild(row);
        });

    } catch (error) {
        showMessage(error.message, false);
        console.error(error);
    }
}

// Load patients and doctors
async function loadPatientsAndDoctors() {
    const [patientResponse, doctorResponse] = await Promise.all([
        fetch(`${API_URL}/patients`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        }),

        fetch(`${API_URL}/doctors`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        })
    ]);

    const patientData = await patientResponse.json();
    const doctorData = await doctorResponse.json();

    if (!patientResponse.ok || !doctorResponse.ok) {
        throw new Error("Could not load patients or doctors.");
    }

    return {
        patients: patientData.patients || [],
        doctors: doctorData.doctors || []
    };
}

// Add new appointment
async function addAppointment() {
    try {
        const { patients, doctors } = await loadPatientsAndDoctors();

        if (patients.length === 0 || doctors.length === 0) {
            showMessage("Please add patients and doctors first.", false);
            return;
        }

        const patientList = patients.map((patient, index) =>
            `${index + 1}. ${patient.user?.fullName || "Unknown"}`
        ).join("\n");

        const patientChoice = prompt(
            `Choose Patient by number:\n${patientList}`
        );

        if (patientChoice === null) return;

        const patientIndex = Number(patientChoice) - 1;

        if (!Number.isInteger(patientIndex) ||
            patientIndex < 0 ||
            patientIndex >= patients.length) {
            showMessage("Invalid patient selection.", false);
            return;
        }

        const doctorList = doctors.map((doctor, index) =>
            `${index + 1}. ${doctor.user?.fullName || "Unknown"} - ${doctor.specialization}`
        ).join("\n");

        const doctorChoice = prompt(
            `Choose Doctor by number:\n${doctorList}`
        );

        if (doctorChoice === null) return;

        const doctorIndex = Number(doctorChoice) - 1;

        if (!Number.isInteger(doctorIndex) ||
            doctorIndex < 0 ||
            doctorIndex >= doctors.length) {
            showMessage("Invalid doctor selection.", false);
            return;
        }

        const appointmentDate = prompt("Enter appointment date (YYYY-MM-DD):");
        if (!appointmentDate) return;

        const appointmentTime = prompt("Enter appointment time (e.g. 10:00 AM):");
        if (!appointmentTime) return;

        const reason = prompt("Enter appointment reason:");
        if (!reason) return;

        const appointmentData = {
            patient: patients[patientIndex]._id,
            doctor: doctors[doctorIndex]._id,
            appointmentDate,
            appointmentTime,
            reason
        };

        const response = await fetch(`${API_URL}/appointments`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`
            },
            body: JSON.stringify(appointmentData)
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Failed to create appointment");
        }

        showMessage("Appointment created successfully!");
        loadAppointments();

    } catch (error) {
        showMessage(error.message, false);
        console.error(error);
    }
}

// Update appointment status
async function updateAppointment(id, currentStatus) {
    const newStatus = prompt(
        "Enter new status:\nPending\nApproved\nCompleted",
        currentStatus
    );

    if (!newStatus) return;

    const allowedStatuses = ["Pending", "Approved", "Completed"];

    if (!allowedStatuses.includes(newStatus)) {
        showMessage("Invalid status.", false);
        return;
    }

    try {
        const response = await fetch(`${API_URL}/appointments/${id}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`
            },
            body: JSON.stringify({
                status: newStatus
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Failed to update appointment");
        }

        showMessage("Appointment status updated successfully!");
        loadAppointments();

    } catch (error) {
        showMessage(error.message, false);
    }
}

// Cancel appointment
async function cancelAppointment(id) {
    const confirmed = confirm(
        "Are you sure you want to cancel this appointment?"
    );

    if (!confirmed) return;

    try {
        const response = await fetch(
            `${API_URL}/appointments/${id}/cancel`,
            {
                method: "PATCH",
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Failed to cancel appointment");
        }

        showMessage("Appointment cancelled successfully!");
        loadAppointments();

    } catch (error) {
        showMessage(error.message, false);
    }
}

// Add appointment button
addAppointmentBtn.addEventListener("click", addAppointment);

// Logout
document.getElementById("logoutBtn").addEventListener("click", () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "login.html";
});

// Load appointments when page opens
loadAppointments();
