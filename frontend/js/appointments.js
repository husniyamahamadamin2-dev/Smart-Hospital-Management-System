
const API_URL = "http://localhost:5000/api";
const token = localStorage.getItem("token");

const appointmentsTableBody = document.getElementById("appointmentsTableBody");
const addAppointmentBtn = document.getElementById("addAppointmentBtn");
const message = document.getElementById("message");

const modal = document.getElementById("appointmentModal");
const appointmentForm = document.getElementById("appointmentForm");
const modalTitle = document.getElementById("modalTitle");

const appointmentId = document.getElementById("appointmentId");
const patientSelect = document.getElementById("patient");
const doctorSelect = document.getElementById("doctor");
const appointmentDate = document.getElementById("appointmentDate");
const appointmentTime = document.getElementById("appointmentTime");
const reasonInput = document.getElementById("reason");
const statusSelect = document.getElementById("status");
const notesInput = document.getElementById("notes");

const searchInput = document.getElementById("searchAppointment");

let appointments = [];
let patients = [];
let doctors = [];

if (!token) {
    window.location.href = "login.html";
}

// MESSAGE
function showMessage(text, success = true) {
    message.textContent = text;
    message.style.color = success ? "green" : "red";
}

// SAFE TEXT
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

function getPatientName(appointment) {
    return appointment.patient?.user?.fullName || "Unknown Patient";
}

function getDoctorName(appointment) {
    return appointment.doctor?.user?.fullName || "Unknown Doctor";
}

// LOAD APPOINTMENTS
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

        appointments = data.appointments || [];
        displayAppointments(appointments);

    } catch (error) {
        showMessage(error.message, false);
        console.error(error);
    }
}

// DISPLAY APPOINTMENTS
function displayAppointments(list) {
    appointmentsTableBody.innerHTML = "";

    if (list.length === 0) {
        appointmentsTableBody.innerHTML = `
            <tr><td colspan="7">No appointments found.</td></tr>
        `;
        return;
    }

    list.forEach(appointment => {
        const row = document.createElement("tr");

        const date = appointment.appointmentDate
            ? new Date(appointment.appointmentDate).toLocaleDateString()
            : "";

        row.innerHTML = `
            <td>${escapeHTML(getPatientName(appointment))}</td>
            <td>${escapeHTML(getDoctorName(appointment))}</td>
            <td>${escapeHTML(date)}</td>
            <td>${escapeHTML(appointment.appointmentTime)}</td>
            <td>${escapeHTML(appointment.reason)}</td>
            <td>
                <span class="status ${escapeHTML(appointment.status)}">
                    ${escapeHTML(appointment.status)}
                </span>
            </td>
            <td>
                <button class="action-btn edit-btn" data-action="edit">
                    Edit
                </button>
                <button class="action-btn approve-btn" data-action="approve">
                    Approve
                </button>
                <button class="action-btn reject-btn" data-action="reject">
                    Reject
                </button>
                <button class="action-btn cancel-btn" data-action="cancel">
                    Cancel
                </button>
                <button class="action-btn delete-btn" data-action="delete">
                    Delete
                </button>
            </td>
        `;

        row.querySelectorAll("button").forEach(button => {
            button.addEventListener("click", () => {
                handleAppointmentAction(
                    button.dataset.action,
                    appointment
                );
            });
        });

        appointmentsTableBody.appendChild(row);
    });
}

// LOAD PATIENTS AND DOCTORS
async function loadPatientsAndDoctors() {
    try {
        const [patientResponse, doctorResponse] = await Promise.all([
            fetch(`${API_URL}/patients`, {
                headers: { Authorization: `Bearer ${token}` }
            }),
            fetch(`${API_URL}/doctors`, {
                headers: { Authorization: `Bearer ${token}` }
            })
        ]);

        const patientData = await patientResponse.json();
        const doctorData = await doctorResponse.json();

        if (!patientResponse.ok || !doctorResponse.ok) {
            throw new Error("Could not load patients or doctors.");
        }

        patients = patientData.patients || [];
        doctors = doctorData.doctors || [];

        patientSelect.innerHTML = '<option value="">Select Patient</option>';

        patients.forEach(patient => {
            const option = document.createElement("option");
            option.value = patient._id;
            option.textContent = patient.user?.fullName || "Unknown Patient";
            patientSelect.appendChild(option);
        });

        doctorSelect.innerHTML = '<option value="">Select Doctor</option>';

        doctors.forEach(doctor => {
            const option = document.createElement("option");
            option.value = doctor._id;
            option.textContent =
                `${doctor.user?.fullName || "Unknown Doctor"} - ${doctor.specialization || ""}`;
            doctorSelect.appendChild(option);
        });

    } catch (error) {
        showMessage(error.message, false);
        throw error;
    }
}

// OPEN MODAL FOR ADD
async function openAddModal() {
    try {
        await loadPatientsAndDoctors();

        if (patients.length === 0 || doctors.length === 0) {
            showMessage("Please add patients and doctors first.", false);
            return;
        }

        appointmentForm.reset();
        appointmentId.value = "";
        modalTitle.textContent = "Add Appointment";
        statusSelect.value = "Pending";

        patientSelect.disabled = false;
        doctorSelect.disabled = false;
        statusSelect.disabled = true;

        modal.style.display = "flex";

    } catch (error) {
        console.error(error);
    }
}

// OPEN MODAL FOR EDIT
async function openEditModal(appointment) {
    try {
        await loadPatientsAndDoctors();

        appointmentForm.reset();

        appointmentId.value = appointment._id;
        modalTitle.textContent = "Edit Appointment";

        patientSelect.value = appointment.patient?._id || "";
        doctorSelect.value = appointment.doctor?._id || "";

        appointmentDate.value = appointment.appointmentDate
            ? new Date(appointment.appointmentDate).toISOString().split("T")[0]
            : "";

        appointmentTime.value = appointment.appointmentTime || "";
        reasonInput.value = appointment.reason || "";
        statusSelect.value = appointment.status || "Pending";
        notesInput.value = appointment.notes || "";

        patientSelect.disabled = false;
        doctorSelect.disabled = false;
        statusSelect.disabled = false;

        modal.style.display = "flex";

    } catch (error) {
        console.error(error);
    }
}

// CLOSE MODAL
function closeModal() {
    modal.style.display = "none";
    appointmentForm.reset();
    appointmentId.value = "";
    patientSelect.disabled = false;
    doctorSelect.disabled = false;
    statusSelect.disabled = false;
}

document.getElementById("closeModalBtn").addEventListener("click", closeModal);
document.getElementById("cancelModalBtn").addEventListener("click", closeModal);

modal.addEventListener("click", event => {
    if (event.target === modal) {
        closeModal();
    }
});

// SAVE APPOINTMENT
appointmentForm.addEventListener("submit", async event => {
    event.preventDefault();

    const id = appointmentId.value;

    const appointmentData = {
        patient: patientSelect.value,
        doctor: doctorSelect.value,
        appointmentDate: appointmentDate.value,
        appointmentTime: appointmentTime.value,
        reason: reasonInput.value.trim(),
        notes: notesInput.value.trim()
    };

    if (id) {
        appointmentData.status = statusSelect.value;
    }

    try {
        const response = await fetch(
            id ? `${API_URL}/appointments/${id}` : `${API_URL}/appointments`,
            {
                method: id ? "PUT" : "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify(appointmentData)
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Failed to save appointment");
        }

        closeModal();
        showMessage(data.message || "Appointment saved successfully!");
        await loadAppointments();

    } catch (error) {
        showMessage(error.message, false);
    }
});

// APPROVE / REJECT / CANCEL / DELETE / EDIT
async function handleAppointmentAction(action, appointment) {
    const id = appointment._id;

    if (action === "edit") {
        await openEditModal(appointment);
        return;
    }

    if (action === "approve" || action === "reject") {
        const newStatus = action === "approve" ? "Approved" : "Rejected";

        if (!confirm(`Are you sure you want to ${action} this appointment?`)) {
            return;
        }

        await updateAppointmentStatus(id, newStatus);
        return;
    }

    if (action === "cancel") {
        if (!confirm("Are you sure you want to cancel this appointment?")) {
            return;
        }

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

            showMessage(data.message);
            await loadAppointments();

        } catch (error) {
            showMessage(error.message, false);
        }

        return;
    }

    if (action === "delete") {
        if (!confirm("Permanently delete this appointment? This cannot be undone.")) {
            return;
        }

        try {
            const response = await fetch(`${API_URL}/appointments/${id}`, {
                method: "DELETE",
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Failed to delete appointment");
            }

            showMessage(data.message);
            await loadAppointments();

        } catch (error) {
            showMessage(error.message, false);
        }
    }
}

// UPDATE STATUS
async function updateAppointmentStatus(id, status) {
    try {
        const response = await fetch(`${API_URL}/appointments/${id}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`
            },
            body: JSON.stringify({ status })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Failed to update status");
        }

        showMessage(data.message);
        await loadAppointments();

    } catch (error) {
        showMessage(error.message, false);
    }
}

// SEARCH
searchInput.addEventListener("input", () => {
    const searchTerm = searchInput.value.toLowerCase().trim();

    const filteredAppointments = appointments.filter(appointment => {
        return (
            getPatientName(appointment).toLowerCase().includes(searchTerm) ||
            getDoctorName(appointment).toLowerCase().includes(searchTerm) ||
            (appointment.status || "").toLowerCase().includes(searchTerm) ||
            (appointment.reason || "").toLowerCase().includes(searchTerm)
        );
    });

    displayAppointments(filteredAppointments);
});

// ADD BUTTON
addAppointmentBtn.addEventListener("click", openAddModal);

// LOGOUT
document.getElementById("logoutBtn").addEventListener("click", () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "login.html";
});

// INITIAL LOAD
loadAppointments();
