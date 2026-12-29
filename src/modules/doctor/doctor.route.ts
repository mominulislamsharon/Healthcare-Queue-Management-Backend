import { Router, Request, Response, NextFunction } from "express";
import { UserRole } from "@prisma/client";
import { doctorController } from "./doctor.controller";
import { doctorValidation } from "./doctor.validation";
import authMiddleware from "../../middlewares/auth.middleware";
import authorizeRoles from "../../middlewares/authorize.middleware";
import validateRequest from "../../middlewares/validateRequest";

const router = Router();


// Public: Get all available doctors
router.get("/", doctorController.getAllDoctors);

// Admin: Create doctor profile
router.post(
  "/",
  authMiddleware,
  authorizeRoles(UserRole.ADMIN),
  validateRequest(doctorValidation.createDoctorValidationSchema),
  doctorController.createDoctor,
);

// Admin: Update doctor profile
router.patch(
  "/:id",
  authMiddleware,
  authorizeRoles(UserRole.ADMIN),
  validateRequest(doctorValidation.updateDoctorValidationSchema),
  doctorController.updateDoctor,
);

// Public: Get single doctor details
router.get("/:id", doctorController.getSingleDoctor);

export default router;
