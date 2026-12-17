
const { createNotification } = require("./notificationController");
const User = require("../models/User");
const Appointment = require("../models/Appointment");
const Patient = require("../models/Patient");
const Doctor = require("../models/Doctor");

// CREATE APPOINTMENT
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

        const existingPatient = await Patient.findById(patientId)
            .populate("user", "fullName");

        if (!existingPatient) {
            return res.status(404).json({
                message: "Patient not found"
            });
        }

        const existingDoctor = await Doctor.findById(doctor)
            .populate("user", "fullName");

        if (!existingDoctor) {
            return res.status(404).json({
                message: "Doctor not found"
            });
        }

        const selectedDate = new Date(appointmentDate);

        if (isNaN(selectedDate.getTime()) || selectedDate < new Date()) {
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

        // CREATE NOTIFICATIONS
        try {
            const patientName =
                existingPatient.user?.fullName || "Patient";

            const doctorName =
                existingDoctor.user?.fullName || "Doctor";

            const dateText = selectedDate.toLocaleDateString();

            const notificationJobs = [];

            // Notify patient
            if (existingPatient.user?._id) {
                notificationJobs.push(
                    createNotification({
                        recipient: existingPatient.user._id,
                        title: "Appointment Request Submitted",
                        message: `Your appointment request with Dr. ${doctorName} for ${dateText} at ${appointmentTime} has been submitted.`,
                        type: "Appointment"
                    })
                );
            }

            // Notify doctor
            if (existingDoctor.user?._id) {
                notificationJobs.push(
                    createNotification({
                        recipient: existingDoctor.user._id,
                        title: "New Appointment Request",
                        message: `${patientName} has requested an appointment for ${dateText} at ${appointmentTime}.`,
                        type: "Appointment"
                    })
                );
            }

            // Notify all administrators
            const admins = await User.find({
                role: "admin"
            }).select("_id");

            for (const admin of admins) {
                notificationJobs.push(
                    createNotification({
                        recipient: admin._id,
                        title: "New Appointment Booked",
                        message: `${patientName} has booked an appointment with Dr. ${doctorName} for ${dateText} at ${appointmentTime}.`,
                        type: "Appointment"
                    })
                );
            }

            await Promise.allSettled(notificationJobs);

        } catch (notificationError) {
            console.error(
                "Appointment notification error:",
                notificationError.message
            );
        }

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

// GET ALL APPOINTMENTS (ADMIN)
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

// GET MY APPOINTMENTS (PATIENT)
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

// UPDATE APPOINTMENT (ADMIN AND ASSIGNED DOCTOR)
const updateAppointment = async (req, res) => {
    try {
        const {
            status,
            notes,
            appointmentDate,
            appointmentTime,
            reason,
            patient,
            doctor: doctorId
        } = req.body;

        const appointment = await Appointment.findById(req.params.id);

        if (!appointment) {
            return res.status(404).json({
                message: "Appointment not found"
            });
        }

        const previousStatus = appointment.status;

        // Doctor can update only assigned appointments
        if (req.user.role === "doctor") {
            const doctorProfile = await Doctor.findOne({
                user: req.user.id
            });

            if (
                !doctorProfile ||
                appointment.doctor.toString() !== doctorProfile._id.toString()
            ) {
                return res.status(403).json({
                    message: "You can only update your assigned appointments."
                });
            }

            const allowedStatuses = ["Approved", "Completed"];

            if (status !== undefined) {
                if (!allowedStatuses.includes(status)) {
                    return res.status(400).json({
                        message: "Doctors can only approve or complete appointments."
                    });
                }
                appointment.status = status;
            }

            if (notes !== undefined) {
                appointment.notes = notes;
            }
        }

        // Admin can edit appointment details and status
        if (req.user.role === "admin") {
            const allowedStatuses = [
                "Pending",
                "Approved",
                "Completed",
                "Cancelled",
                "Rejected"
            ];

            if (status !== undefined) {
                if (!allowedStatuses.includes(status)) {
                    return res.status(400).json({
                        message: "Invalid appointment status."
                    });
                }
                appointment.status = status;
            }

            if (appointmentDate !== undefined) {
                const newDate = new Date(appointmentDate);

                if (isNaN(newDate.getTime()) || newDate < new Date()) {
                    return res.status(400).json({
                        message: "Please select a valid future date."
                    });
                }

                appointment.appointmentDate = newDate;
            }

            if (appointmentTime !== undefined) {
                appointment.appointmentTime = appointmentTime;
            }

            if (reason !== undefined) {
                if (!reason.trim()) {
                    return res.status(400).json({
                        message: "Appointment reason cannot be empty."
                    });
                }
                appointment.reason = reason.trim();
            }

            if (patient !== undefined) {
                const existingPatient = await Patient.findById(patient);

                if (!existingPatient) {
                    return res.status(404).json({
                        message: "Patient not found."
                    });
                }

                appointment.patient = patient;
            }

            if (doctorId !== undefined) {
                const existingDoctor = await Doctor.findById(doctorId);

                if (!existingDoctor) {
                    return res.status(404).json({
                        message: "Doctor not found."
                    });
                }

                appointment.doctor = doctorId;
            }

            if (notes !== undefined) {
                appointment.notes = notes;
            }
        }

        await appointment.save();

        // NOTIFICATIONS FOR STATUS CHANGES
        if (previousStatus !== appointment.status) {
            let title = "";
            let message = "";

            if (appointment.status === "Approved") {
                title = "Appointment Approved";
                message = "Your appointment has been approved.";
            } else if (appointment.status === "Cancelled") {
                title = "Appointment Cancelled";
                message = "Your appointment has been cancelled.";
            } else if (appointment.status === "Rejected") {
                title = "Appointment Rejected";
                message = "Your appointment request has been rejected.";
            } else if (appointment.status === "Completed") {
                title = "Appointment Completed";
                message = "Your appointment has been completed.";
            }

            if (title) {
                try {
                    const patientProfile = await Patient.findById(
                        appointment.patient
                    );

                    const doctorProfile = await Doctor.findById(
                        appointment.doctor
                    );

                    const notificationJobs = [];

                    if (patientProfile?.user) {
                        notificationJobs.push(
                            createNotification({
                                recipient: patientProfile.user,
                                title,
                                message,
                                type: "Appointment"
                            })
                        );
                    }

                    if (doctorProfile?.user) {
                        notificationJobs.push(
                            createNotification({
                                recipient: doctorProfile.user,
                                title: `Appointment ${appointment.status}`,
                                message: `An appointment status has changed to ${appointment.status}.`,
                                type: "Appointment"
                            })
                        );
                    }

                    await Promise.allSettled(notificationJobs);

                } catch (notificationError) {
                    console.error(
                        "Notification creation failed:",
                        notificationError.message
                    );
                }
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

// CANCEL APPOINTMENT (ADMIN)
const cancelAppointment = async (req, res) => {
    try {
        const appointment = await Appointment.findById(req.params.id);

        if (!appointment) {
            return res.status(404).json({
                message: "Appointment not found"
            });
        }

        if (["Completed", "Cancelled"].includes(appointment.status)) {
            return res.status(400).json({
                message: "This appointment cannot be cancelled."
            });
        }

        appointment.status = "Cancelled";
        await appointment.save();

        try {
            const patientProfile = await Patient.findById(
                appointment.patient
            );

            const doctorProfile = await Doctor.findById(
                appointment.doctor
            );

            const notificationJobs = [];

            if (patientProfile?.user) {
                notificationJobs.push(
                    createNotification({
                        recipient: patientProfile.user,
                        title: "Appointment Cancelled",
                        message: "Your appointment has been cancelled.",
                        type: "Appointment"
                    })
                );
            }

            if (doctorProfile?.user) {
                notificationJobs.push(
                    createNotification({
                        recipient: doctorProfile.user,
                        title: "Appointment Cancelled",
                        message: "An assigned appointment has been cancelled.",
                        type: "Appointment"
                    })
                );
            }

            await Promise.allSettled(notificationJobs);

        } catch (notificationError) {
            console.error(
                "Cancellation notification error:",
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

// DELETE APPOINTMENT (ADMIN)
const deleteAppointment = async (req, res) => {
    try {
        const appointment = await Appointment.findById(req.params.id);

        if (!appointment) {
            return res.status(404).json({
                message: "Appointment not found"
            });
        }

        await Appointment.findByIdAndDelete(req.params.id);

        return res.status(200).json({
            message: "Appointment deleted successfully"
        });

    } catch (error) {
        return res.status(500).json({
            message: "Appointment deletion failed",
            error: error.message
        });
    }
};

// GET DOCTOR APPOINTMENTS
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

// EXPORT FUNCTIONS
module.exports = {
    createAppointment,
    getAllAppointments,
    getMyAppointments,
    getDoctorAppointments,
    updateAppointment,
    cancelAppointment,
    deleteAppointment
};
