
const API_URL = "http://localhost:5000/api";

const token = localStorage.getItem("token");

const tableBody = document.getElementById("medicalRecordsTableBody");
const modal = document.getElementById("medicalRecordModal");
const form = document.getElementById("medicalRecordForm");
const messageBox = document.getElementById("message");

const patientSelect = document.getElementById("patient");
const doctorSelect = document.getElementById("doctor");
const appointmentSelect = document.getElementById("appointment");

let medicalRecords = [];
let patients = [];
let doctors = [];
let appointments = [];


// Check authentication
if (!token) {
    window.location.href = "login.html";
}


// API REQUEST FUNCTION
async function apiRequest(endpoint, options = {}) {
    const response = await fetch(`${API_URL}${endpoint}`, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
            ...options.headers
        }
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Request failed");
    }

    return data;
}


// SHOW MESSAGE
function showMessage(message, type = "success") {
    messageBox.textContent = message;
    messageBox.className = type;

    setTimeout(() => {
        messageBox.textContent = "";
        messageBox.className = "";
    }, 4000);
}


// GET PATIENT NAME
function getPatientName(patient) {
    return patient?.user?.fullName ||
        patient?.fullName ||
        "Unknown Patient";
}


// GET DOCTOR NAME
function getDoctorName(doctor) {
    return doctor?.user?.fullName ||
        doctor?.fullName ||
        "Unknown Doctor";
}


// LOAD PATIENTS
async function loadPatients() {
    const data = await apiRequest("/patients");

    patients = data.patients || [];

    patientSelect.innerHTML =
        '<option value="">Select Patient</option>';

    patients.forEach(patient => {
        const option = document.createElement("option");

        option.value = patient._id || patient.id;
        option.textContent = getPatientName(patient);

        patientSelect.appendChild(option);
    });
}


// LOAD DOCTORS
async function loadDoctors() {
    const data = await apiRequest("/doctors");

    doctors = data.doctors || [];

    doctorSelect.innerHTML =
        '<option value="">Select Doctor</option>';

    doctors.forEach(doctor => {
        const option = document.createElement("option");

        option.value = doctor._id || doctor.id;
        option.textContent = getDoctorName(doctor);

        doctorSelect.appendChild(option);
    });
}


// LOAD APPOINTMENTS
async function loadAppointments() {
    const data = await apiRequest("/appointments");

    appointments = data.appointments || [];

    updateAppointmentOptions();
}


// FILTER APPOINTMENTS BY PATIENT AND DOCTOR
function updateAppointmentOptions(selectedAppointment = "") {
    const patientId = patientSelect.value;
    const doctorId = doctorSelect.value;

    appointmentSelect.innerHTML =
        '<option value="">No Appointment</option>';

    const filteredAppointments = appointments.filter(appointment => {
        const appointmentPatient =
            appointment.patient?._id || appointment.patient;

        const appointmentDoctor =
            appointment.doctor?._id || appointment.doctor;

        return (
            patientId &&
            doctorId &&
            appointmentPatient?.toString() === patientId &&
            appointmentDoctor?.toString() === doctorId
        );
    });

    filteredAppointments.forEach(appointment => {
        const option = document.createElement("option");

        option.value = appointment._id;

        const date = appointment.appointmentDate
            ? new Date(appointment.appointmentDate).toLocaleDateString()
            : "";

        option.textContent =
            `${date} - ${appointment.appointmentTime || ""} (${appointment.status || "Pending"})`;

        appointmentSelect.appendChild(option);
    });

    if (
        selectedAppointment &&
        filteredAppointments.some(
            item => item._id === selectedAppointment
        )
    ) {
        appointmentSelect.value = selectedAppointment;
    }
}


// LOAD MEDICAL RECORDS
async function loadMedicalRecords() {
    try {
        tableBody.innerHTML = `
            <tr>
                <td colspan="7">Loading medical records...</td>
            </tr>
        `;

        const data = await apiRequest("/medical-records");

        medicalRecords = data.medicalRecords || data.records || [];

        displayMedicalRecords(medicalRecords);

    } catch (error) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="7">${escapeHTML(error.message)}</td>
            </tr>
        `;

        showMessage(error.message, "error");
    }
}


// DISPLAY MEDICAL RECORDS
function displayMedicalRecords(records) {
    tableBody.innerHTML = "";

    if (!records.length) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="7">No medical records found.</td>
            </tr>
        `;
        return;
    }

    records.forEach(record => {
        const row = document.createElement("tr");

        const patientName = getPatientName(record.patient);
        const doctorName = getDoctorName(record.doctor);

        row.innerHTML = `
            <td>${escapeHTML(patientName)}</td>
            <td>${escapeHTML(doctorName)}</td>
            <td>${escapeHTML(record.diagnosis || "")}</td>
            <td>${escapeHTML(record.symptoms || "")}</td>
            <td>${escapeHTML(record.treatment || "")}</td>
            <td>${escapeHTML(record.prescription || "")}</td>
            <td>
                <button class="edit-btn"
                    data-id="${escapeHTML(record._id)}">
                    Edit
                </button>

                <button class="delete-btn"
                    data-id="${escapeHTML(record._id)}">
                    Delete
                </button>
            </td>
        `;

        tableBody.appendChild(row);
    });
}


// ESCAPE HTML
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => {
        const characters = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return characters[character];
    });
}


// OPEN MODAL
function openModal() {
    modal.style.display = "flex";
}


// CLOSE MODAL
function closeModal() {
    modal.style.display = "none";
    form.reset();

    document.getElementById("medicalRecordId").value = "";

    document.getElementById("modalTitle").textContent =
        "Add Medical Record";

    document.getElementById("saveMedicalRecordBtn").textContent =
        "Save Medical Record";

    updateAppointmentOptions();
}


// ADD MEDICAL RECORD BUTTON
document.getElementById("addMedicalRecordBtn")
    .addEventListener("click", () => {

        form.reset();

        document.getElementById("medicalRecordId").value = "";

        document.getElementById("modalTitle").textContent =
            "Add Medical Record";

        document.getElementById("saveMedicalRecordBtn").textContent =
            "Save Medical Record";

        updateAppointmentOptions();

        openModal();
    });


// CLOSE BUTTONS
document.getElementById("closeModalBtn")
    .addEventListener("click", closeModal);

document.getElementById("cancelModalBtn")
    .addEventListener("click", closeModal);


// CLOSE MODAL WHEN CLICKING OUTSIDE
modal.addEventListener("click", event => {
    if (event.target === modal) {
        closeModal();
    }
});


// UPDATE APPOINTMENT OPTIONS WHEN PATIENT OR DOCTOR CHANGES
patientSelect.addEventListener("change", () => {
    updateAppointmentOptions();
});

doctorSelect.addEventListener("change", () => {
    updateAppointmentOptions();
});


// ADD AND UPDATE MEDICAL RECORD
form.addEventListener("submit", async event => {
    event.preventDefault();

    const recordId =
        document.getElementById("medicalRecordId").value;

    const recordData = {
        patient: patientSelect.value,
        doctor: doctorSelect.value,
        appointment: appointmentSelect.value || undefined,
        diagnosis: document.getElementById("diagnosis").value.trim(),
        symptoms: document.getElementById("symptoms").value.trim(),
        treatment: document.getElementById("treatment").value.trim(),
        prescription: document.getElementById("prescription").value.trim(),
        notes: document.getElementById("notes").value.trim()
    };

    if (!recordData.patient || !recordData.doctor) {
        showMessage("Please select a patient and doctor.", "error");
        return;
    }

    if (!recordData.diagnosis || !recordData.treatment) {
        showMessage("Diagnosis and treatment are required.", "error");
        return;
    }

    try {
        const saveButton =
            document.getElementById("saveMedicalRecordBtn");

        saveButton.disabled = true;
        saveButton.textContent = "Saving...";

        if (recordId) {
            await apiRequest(`/medical-records/${recordId}`, {
                method: "PUT",
                body: JSON.stringify(recordData)
            });

            showMessage("Medical record updated successfully.");

        } else {
            await apiRequest("/medical-records", {
                method: "POST",
                body: JSON.stringify(recordData)
            });

            showMessage("Medical record created successfully.");
        }

        closeModal();

        await loadMedicalRecords();

    } catch (error) {
        showMessage(error.message, "error");

    } finally {
        const saveButton =
            document.getElementById("saveMedicalRecordBtn");

        saveButton.disabled = false;

        saveButton.textContent = "Save Medical Record";
    }
});


// EDIT MEDICAL RECORD
tableBody.addEventListener("click", event => {
    const editButton = event.target.closest(".edit-btn");

    if (!editButton) return;

    const record = medicalRecords.find(
        item => item._id === editButton.dataset.id
    );

    if (!record) return;

    document.getElementById("medicalRecordId").value =
        record._id;

    patientSelect.value =
        record.patient?._id || record.patient || "";

    doctorSelect.value =
        record.doctor?._id || record.doctor || "";

    document.getElementById("diagnosis").value =
        record.diagnosis || "";

    document.getElementById("symptoms").value =
        record.symptoms || "";

    document.getElementById("treatment").value =
        record.treatment || "";

    document.getElementById("prescription").value =
        record.prescription || "";

    document.getElementById("notes").value =
        record.notes || "";

    document.getElementById("modalTitle").textContent =
        "Edit Medical Record";

    document.getElementById("saveMedicalRecordBtn").textContent =
        "Update Medical Record";

    updateAppointmentOptions(
        record.appointment?._id || record.appointment || ""
    );

    openModal();
});


// DELETE MEDICAL RECORD
tableBody.addEventListener("click", async event => {
    const deleteButton = event.target.closest(".delete-btn");

    if (!deleteButton) return;

    const recordId = deleteButton.dataset.id;

    const confirmed = confirm(
        "Are you sure you want to delete this medical record?"
    );

    if (!confirmed) return;

    try {
        await apiRequest(`/medical-records/${recordId}`, {
            method: "DELETE"
        });

        showMessage("Medical record deleted successfully.");

        await loadMedicalRecords();

    } catch (error) {
        showMessage(error.message, "error");
    }
});


// SEARCH MEDICAL RECORDS
document.getElementById("searchMedicalRecords")
    .addEventListener("input", event => {

        const searchText = event.target.value.toLowerCase().trim();

        const filteredRecords = medicalRecords.filter(record => {
            const searchableText = [
                getPatientName(record.patient),
                getDoctorName(record.doctor),
                record.diagnosis,
                record.symptoms,
                record.treatment,
                record.prescription
            ].join(" ").toLowerCase();

            return searchableText.includes(searchText);
        });

        displayMedicalRecords(filteredRecords);
    });


// LOGOUT
document.getElementById("logoutBtn")
    .addEventListener("click", () => {

        localStorage.removeItem("token");
        localStorage.removeItem("user");

        window.location.href = "login.html";
    });


// INITIALIZE PAGE
async function initializePage() {
    try {
        await Promise.all([
            loadPatients(),
            loadDoctors(),
            loadAppointments()
        ]);

        await loadMedicalRecords();

    } catch (error) {
        showMessage(error.message, "error");
    }
}

initializePage();
