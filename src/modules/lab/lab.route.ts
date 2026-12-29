import { Router } from "express";
import { UserRole } from "@prisma/client";
import authMiddleware from "../../middlewares/auth.middleware";
import authorizeRoles from "../../middlewares/authorize.middleware";
import validateRequest from "../../middlewares/validateRequest";
import { labController } from "./lab.controller";
import { labValidation } from "./lab.validation";

const router = Router();

// Lab Test Routes
router.post(
  "/tests",
  authMiddleware,
  authorizeRoles(UserRole.ADMIN),
  validateRequest(labValidation.createLabTestValidationSchema),
  labController.createLabTest,
);

router.get("/tests", authMiddleware, labController.getLabTests);

// Lab Order Routes
router.post(
  "/orders",
  authMiddleware,
  authorizeRoles(UserRole.ADMIN, UserRole.DOCTOR, UserRole.RECEPTIONIST),
  validateRequest(labValidation.createLabOrderValidationSchema),
  labController.createLabOrder,
);

router.get(
  "/orders/my",
  authMiddleware,
  authorizeRoles(UserRole.PATIENT),
  labController.getMyLabOrders,
);

router.patch(
  "/orders/:id/status",
  authMiddleware,
  authorizeRoles(
    UserRole.ADMIN,
    UserRole.RECEPTIONIST,
    UserRole.LAB_TECHNICIAN,
  ),
  validateRequest(labValidation.updateLabOrderStatusValidationSchema),
  labController.updateLabOrderStatus,
);

// Lab Report Route
router.post(
  "/reports",
  authMiddleware,
  authorizeRoles(UserRole.ADMIN, UserRole.LAB_TECHNICIAN),
  validateRequest(labValidation.createLabReportValidationSchema),
  labController.createLabReport,
);

export default router;
