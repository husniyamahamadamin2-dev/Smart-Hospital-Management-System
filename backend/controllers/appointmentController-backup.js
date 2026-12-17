
const Notification = require("../models/Notification");
const Appointment = require("../models/Appointment");
const Patient = require("../models/Patient");
const Doctor = require("../models/Doctor");

// ==========================================
// CREATE A NEW APPOINTMENT
// ==========================================

const createAppointment = async (req, res) => {
    try {
        const {
            patient,
            doctor,
            appointmentDate,
            appointmentTime,
            reason
        } = req.body;

        if (!doctor || !appointmentDate || !appointmentTime || !reason) {
            return res.status(400).json({
                message: "Please fill in all required fields"
            });
        }

        let patientId;

        if (req.user.role === "admin") {
            if (!patient) {
                return res.status(400).json({
                    message: "Patient ID is required"
                });
            }

            patientId = patient;
        } else if (req.user.role === "patient") {
            const loggedInPatient = await Patient.findOne({
                user: req.user.id
            });

            if (!loggedInPatient) {
                return res.status(404).json({
                    message: "Patient profile not found"
                });
            }

            patientId = loggedInPatient._id;
        }

        const existingPatient = await Patient.findById(patientId);

        if (!existingPatient) {
            return res.status(404).json({
                message: "Patient not found"
            });
        }

        const existingDoctor = await Doctor.findById(doctor);

        if (!existingDoctor) {
            return res.status(404).json({
                message: "Doctor not found"
            });
        }

        const selectedDate = new Date(appointmentDate);

        if (
            isNaN(selectedDate.getTime()) ||
            selectedDate < new Date()
        ) {
            return res.status(400).json({
                message: "Please select a valid future date"
            });
        }

        const appointment = await Appointment.create({
            patient: patientId,
            doctor,
            appointmentDate: selectedDate,
            appointmentTime,
            reason
        });

        return res.status(201).json({
            message: "Appointment booked successfully",
            appointment
        });

    } catch (error) {
        return res.status(500).json({
            message: "Appointment booking failed",
            error: error.message
        });
    }
};


// ==========================================
// GET ALL APPOINTMENTS (ADMIN)
// ==========================================

const getAllAppointments = async (req, res) => {
    try {
        const appointments = await Appointment.find()
            .populate({
                path: "patient",
                populate: {
                    path: "user",
                    select: "fullName email phone"
                }
            })
            .populate({
                path: "doctor",
                populate: {
                    path: "user",
                    select: "fullName email phone"
                }
            })
            .sort({ createdAt: -1 });

        return res.status(200).json({
            message: "Appointments retrieved successfully",
            count: appointments.length,
            appointments
        });

    } catch (error) {
        return res.status(500).json({
            message: "Failed to retrieve appointments",
            error: error.message
        });
    }
};


// ==========================================
// GET MY APPOINTMENTS (PATIENT)
// ==========================================

const getMyAppointments = async (req, res) => {
    try {
        const patient = await Patient.findOne({
            user: req.user.id
        });

        if (!patient) {
            return res.status(404).json({
                message: "Patient profile not found"
            });
        }

        const appointments = await Appointment.find({
            patient: patient._id
        })
            .populate({
                path: "doctor",
                populate: {
                    path: "user",
                    select: "fullName email phone"
                }
            })
            .sort({ createdAt: -1 });

        return res.status(200).json({
            message: "Your appointments retrieved successfully",
            count: appointments.length,
            appointments
        });

    } catch (error) {
        return res.status(500).json({
            message: "Failed to retrieve your appointments",
            error: error.message
        });
    }
};


// ==========================================
// UPDATE APPOINTMENT STATUS
// ADMIN AND ASSIGNED DOCTOR
// ==========================================

const updateAppointment = async (req, res) => {
    try {
        const { status, notes } = req.body;

        const appointment = await Appointment.findById(req.params.id);

        if (!appointment) {
            return res.status(404).json({
                message: "Appointment not found"
            });
        }

        // Save previous status
        const previousStatus = appointment.status;

        // Doctor can update only assigned appointments
        if (req.user.role === "doctor") {
            const doctor = await Doctor.findOne({
                user: req.user.id
            });

            if (
                !doctor ||
                appointment.doctor.toString() !== doctor._id.toString()
            ) {
                return res.status(403).json({
                    message: "Access denied. You can only update your assigned appointments."
                });
            }
        }

        // Validate appointment status
        if (status !== undefined) {
            const allowedStatuses =
                req.user.role === "doctor"
                    ? ["Approved", "Completed"]
                    : ["Pending", "Approved", "Completed", "Cancelled"];

            if (!allowedStatuses.includes(status)) {
                return res.status(403).json({
                    message: req.user.role === "doctor"
                        ? "Doctors can only set status to Approved or Completed."
                        : "Invalid appointment status."
                });
            }

            appointment.status = status;
        }

        // Update appointment notes
        if (notes !== undefined) {
            appointment.notes = notes;
        }

        await appointment.save();

        // Create notification when status changes
        if (previousStatus !== appointment.status) {
            try {
                if (appointment.status === "Approved") {
                    await Notification.create({
                        patient: appointment.patient,
                        title: "Appointment Approved",
                        message: "Your appointment has been approved.",
                        type: "Appointment"
                    });
                } else if (appointment.status === "Cancelled") {
                    await Notification.create({
                        patient: appointment.patient,
                        title: "Appointment Cancelled",
                        message: "Your appointment has been cancelled.",
                        type: "Appointment"
                    });
                }
            } catch (notificationError) {
                console.error(
                    "Notification creation failed:",
                    notificationError.message
                );
            }
        }

        return res.status(200).json({
            message: "Appointment updated successfully",
            appointment
        });

    } catch (error) {
        return res.status(500).json({
            message: "Appointment update failed",
            error: error.message
        });
    }
};


// ==========================================
// CANCEL APPOINTMENT (ADMIN)
// ==========================================

const cancelAppointment = async (req, res) => {
    try {
        const appointment = await Appointment.findById(req.params.id);

        if (!appointment) {
            return res.status(404).json({
                message: "Appointment not found"
            });
        }

        if (appointment.status === "Completed") {
            return res.status(400).json({
                message: "Completed appointments cannot be cancelled"
            });
        }

        if (appointment.status === "Cancelled") {
            return res.status(400).json({
                message: "Appointment is already cancelled"
            });
        }

        appointment.status = "Cancelled";

        await appointment.save();

        // Create cancellation notification
        try {
            await Notification.create({
                patient: appointment.patient,
                title: "Appointment Cancelled",
                message: "Your appointment has been cancelled.",
                type: "Appointment"
            });
        } catch (notificationError) {
            console.error(
                "Notification creation failed:",
                notificationError.message
            );
        }

        return res.status(200).json({
            message: "Appointment cancelled successfully",
            appointment
        });

    } catch (error) {
        return res.status(500).json({
            message: "Appointment cancellation failed",
            error: error.message
        });
    }
};


// ==========================================
// GET DOCTOR APPOINTMENTS
// ==========================================

const getDoctorAppointments = async (req, res) => {
    try {
        const doctor = await Doctor.findOne({
            user: req.user.id
        });

        if (!doctor) {
            return res.status(404).json({
                message: "Doctor profile not found"
            });
        }

        const appointments = await Appointment.find({
            doctor: doctor._id
        })
            .populate({
                path: "patient",
                populate: {
                    path: "user",
                    select: "fullName email phone"
                }
            })
            .sort({ createdAt: -1 });

        return res.status(200).json({
            message: "Your assigned appointments retrieved successfully",
            count: appointments.length,
            appointments
        });

    } catch (error) {
        return res.status(500).json({
            message: "Failed to retrieve your assigned appointments",
            error: error.message
        });
    }
};


// ==========================================
// EXPORT ALL FUNCTIONS
// ==========================================

module.exports = {
    createAppointment,
    getAllAppointments,
    getMyAppointments,
    getDoctorAppointments,
    updateAppointment,
    cancelAppointment
};
