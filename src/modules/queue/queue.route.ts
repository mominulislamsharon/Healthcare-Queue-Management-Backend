import { Router } from "express";
import authMiddleware from "../../middlewares/auth.middleware";
import authorizeRoles from "../../middlewares/authorize.middleware";
import validateRequest from "../../middlewares/validateRequest";
import { UserRole } from "@prisma/client";
import queueController from "./queue.controller";
import { queueValidation } from "./queue.validation";

const router = Router();

// Patient check-in or Receptionist/Admin check-in
router.post(
  "/check-in",
  authMiddleware,
  authorizeRoles(UserRole.RECEPTIONIST, UserRole.ADMIN),
  validateRequest(queueValidation.checkInValidationSchema),
  queueController.checkIn,
);

// Patient
router.get(
  "/my",
  authMiddleware,
  authorizeRoles(UserRole.PATIENT),
  queueController.getMyQueue,
);

// Doctor/Admin/Receptionist
router.get(
  "/doctor/:doctorId",
  authMiddleware,
  authorizeRoles(UserRole.DOCTOR, UserRole.ADMIN, UserRole.RECEPTIONIST),
  queueController.getDoctorQueue,
);

// Doctor/Admin/Receptionist queue status update
router.patch(
  "/:id/status",
  authMiddleware,
  authorizeRoles(UserRole.DOCTOR, UserRole.ADMIN, UserRole.RECEPTIONIST),
  validateRequest(queueValidation.updateQueueStatusValidationSchema),
  queueController.updateQueueStatus,
);

export default router;
