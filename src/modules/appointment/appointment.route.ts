import { Router, Request, Response, NextFunction } from "express";
import { UserRole } from "@prisma/client";

import authMiddleware from "../../middlewares/auth.middleware";
import authorizeRoles from "../../middlewares/authorize.middleware";

import { appointmentController } from "./appointment.controller";
import { appointmentValidation } from "./appointment.validation";
import validateRequest from "../../middlewares/validateRequest";

const router = Router();

// Patient: Book appointment
router.post(
  "/",
  authMiddleware,
  validateRequest(appointmentValidation.createAppointmentValidationSchema),
  appointmentController.createAppointment,
);

// Patient: Get own appointments
router.get(
  "/my",
  authMiddleware,
  authorizeRoles(UserRole.PATIENT),
  appointmentController.getMyAppointments,
);

// Admin and Receptionist: Get all appointments
router.get(
  "/",
  authMiddleware,
  authorizeRoles(UserRole.ADMIN, UserRole.RECEPTIONIST),
  appointmentController.getAllAppointments,
);

// Doctor: Get own appointments
router.get(
  "/doctor",
  authMiddleware,
  authorizeRoles(UserRole.DOCTOR),
  appointmentController.getDoctorAppointments,
);

// Patient can cancel own appointment.
// Doctor can complete own appointment.
// Admin and Receptionist can manage appointment status.
router.patch(
  "/:id/status",
  authMiddleware,
  authorizeRoles(
    UserRole.PATIENT,
    UserRole.DOCTOR,
    UserRole.ADMIN,
    UserRole.RECEPTIONIST,
  ),
  validateRequest(
    appointmentValidation.updateAppointmentStatusValidationSchema,
  ),
  appointmentController.updateAppointmentStatus,
);

export default router;
