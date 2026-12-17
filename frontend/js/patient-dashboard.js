
// ==========================================
// PATIENT DASHBOARD JAVASCRIPT
// ==========================================

// Get authentication information
const token = localStorage.getItem("token");
const user = JSON.parse(localStorage.getItem("user") || "null");

// Check patient authentication
if (!token || !user || user.role !== "patient") {

    localStorage.removeItem("token");
    localStorage.removeItem("user");

    window.location.href = "login.html";

} else {

    // Display patient name
    document.getElementById("patientName").textContent =
        user.fullName || "Patient";


    // ==========================================
    // HELPER: SAFE HTML TEXT
    // ==========================================

    function escapeHTML(value) {

        return String(value ?? "").replace(/[&<>"']/g, character => {

            const entities = {
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#039;"
            };

            return entities[character];
        });
    }


    // ==========================================
    // HANDLE UNAUTHORIZED REQUEST
    // ==========================================

    function handleUnauthorized() {

        localStorage.removeItem("token");
        localStorage.removeItem("user");

        window.location.href = "login.html";
    }


    // ==========================================
    // LOAD PATIENT APPOINTMENTS
    // ==========================================

    async function loadAppointments() {

        const appointmentCount =
            document.getElementById("totalAppointments");

        const appointmentsBody =
            document.getElementById("recentAppointmentsBody");

        try {

            appointmentCount.textContent = "Loading...";

            appointmentsBody.innerHTML = `
                <tr>
                    <td colspan="5">Loading appointments...</td>
                </tr>
            `;

            const response = await fetch(
                "http://localhost:5000/api/appointments/my",
                {
                    method: "GET",
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (response.status === 401) {
                handleUnauthorized();
                return;
            }

            if (!response.ok) {
                throw new Error(
                    data.message || "Failed to load appointments"
                );
            }

            const appointments = data.appointments || [];

            appointmentCount.textContent =
                data.count ?? appointments.length;

            if (appointments.length === 0) {

                appointmentsBody.innerHTML = `
                    <tr>
                        <td colspan="5">
                            You have no appointments yet.
                        </td>
                    </tr>
                `;

                return;
            }

            const recentAppointments = appointments.slice(0, 5);

            appointmentsBody.innerHTML = recentAppointments.map(
                appointment => {

                    const doctorName =
                        appointment.doctor?.user?.fullName ||
                        "Doctor not available";

                    const specialization =
                        appointment.doctor?.specialization ||
                        "Not specified";

                    const appointmentDate =
                        appointment.appointmentDate
                            ? new Date(
                                appointment.appointmentDate
                            ).toLocaleDateString()
                            : "Not available";

                    const appointmentTime =
                        appointment.appointmentTime || "Not available";

                    const status =
                        appointment.status || "Pending";

                    const safeStatus = escapeHTML(status);

                    return `
                        <tr>
                            <td>${escapeHTML(doctorName)}</td>
                            <td>${escapeHTML(specialization)}</td>
                            <td>${escapeHTML(appointmentDate)}</td>
                            <td>${escapeHTML(appointmentTime)}</td>
                            <td>
                                <span class="status-badge status-${safeStatus.toLowerCase()}">
                                    ${safeStatus}
                                </span>
                            </td>
                        </tr>
                    `;

                }
            ).join("");

        } catch (error) {

            console.error("Appointments Error:", error);

            appointmentCount.textContent = "Error";

            appointmentsBody.innerHTML = `
                <tr>
                    <td colspan="5">
                        Failed to load appointments.
                        Please try again.
                    </td>
                </tr>
            `;
        }
    }


    // ==========================================
    // LOAD PATIENT MEDICAL RECORDS
    // ==========================================

    async function loadMedicalRecords() {

        const recordsCount =
            document.getElementById("totalMedicalRecords");

        try {

            recordsCount.textContent = "Loading...";

            const response = await fetch(
                "http://localhost:5000/api/medical-records/my",
                {
                    method: "GET",
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (response.status === 401) {
                handleUnauthorized();
                return;
            }

            if (!response.ok) {
                throw new Error(
                    data.message || "Failed to load medical records"
                );
            }

            const records = data.records || [];

            recordsCount.textContent =
                data.count ?? records.length;

        } catch (error) {

            console.error("Medical Records Error:", error);

            recordsCount.textContent = "Error";
        }
    }


    // ==========================================
    // LOAD PATIENT NOTIFICATIONS
    // ==========================================

    async function loadNotifications() {

        const notificationBadge =
            document.getElementById("notificationBadge");

        const unreadCountElement =
            document.getElementById("totalUnreadNotifications");

        try {

            const response = await fetch(
                "http://localhost:5000/api/notifications/my",
                {
                    method: "GET",
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (response.status === 401) {
                handleUnauthorized();
                return;
            }

            if (!response.ok) {
                throw new Error(
                    data.message || "Failed to load notifications"
                );
            }

            const unreadCount = data.unreadCount || 0;

            // Display unread notifications count
            unreadCountElement.textContent = unreadCount;

            // Display notification badge
            if (unreadCount > 0) {

                notificationBadge.textContent = unreadCount;

                notificationBadge.style.display = "inline-block";

            } else {

                notificationBadge.style.display = "none";
            }

        } catch (error) {

            console.error("Notifications Error:", error);

            unreadCountElement.textContent = "Error";

            notificationBadge.style.display = "none";
        }
    }


    // ==========================================
    // LOGOUT
    // ==========================================

    document.getElementById("logoutBtn").addEventListener("click", () => {

        localStorage.removeItem("token");
        localStorage.removeItem("user");

        window.location.href = "login.html";

    });


    // ==========================================
    // LOAD DASHBOARD DATA
    // ==========================================

    loadAppointments();

    loadMedicalRecords();

    loadNotifications();

}
