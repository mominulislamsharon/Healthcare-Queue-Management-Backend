import { Router, Request, Response, NextFunction } from "express";
import { UserRole } from "@prisma/client";

import authMiddleware from "../../middlewares/auth.middleware";
import authorizeRoles from "../../middlewares/authorize.middleware";

import { appointmentController } from "./appointment.controller";
import { appointmentValidation } from "./appointment.validation";

const router = Router();

const validateRequest = (schema: any) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse({
      body: req.body,
      params: req.params,
      query: req.query,
    });

    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: result.error.issues.map((issue: any) => ({
          field: issue.path.join("."),
          message: issue.message,
        })),
      });
    }

    next();
  };
};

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
