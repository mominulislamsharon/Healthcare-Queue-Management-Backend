import { Router, Request, Response, NextFunction } from "express";
import { UserRole } from "@prisma/client";
import { scheduleController } from "./schedule.controller";
import { scheduleValidation } from "./schedule.validation";
import authMiddleware from "../../middlewares/auth.middleware";
import authorizeRoles from "../../middlewares/authorize.middleware";
import validateRequest from "../../middlewares/validateRequest";

const router = Router();

// Public: View a doctor's active schedules
router.get("/doctor/:doctorId", scheduleController.getDoctorSchedules);

// Admin: Create a schedule
router.post(
  "/",
  authMiddleware,
  authorizeRoles(UserRole.ADMIN),
  validateRequest(scheduleValidation.createScheduleValidationSchema),
  scheduleController.createSchedule,
);

// Admin: Update a schedule
router.patch(
  "/:id",
  authMiddleware,
  authorizeRoles(UserRole.ADMIN),
  validateRequest(scheduleValidation.updateScheduleValidationSchema),
  scheduleController.updateSchedule,
);

export default router;
