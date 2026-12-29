import { Router, Request, Response, NextFunction } from "express";
import { UserRole } from "@prisma/client";
import { scheduleController } from "./schedule.controller";
import { scheduleValidation } from "./schedule.validation";
import authMiddleware from "../../middlewares/auth.middleware";
import authorizeRoles from "../../middlewares/authorize.middleware";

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
