import { Router } from "express";
import authMiddleware from "../../middlewares/auth.middleware";
import authorizeRoles from "../../middlewares/authorize.middleware";
import { UserRole } from "@prisma/client";
import { dashboardController } from "./dashboard.controller";

const router = Router();

router.get(
  "/stats",
  authMiddleware,
  authorizeRoles(UserRole.ADMIN),
  dashboardController.getDashboardStats,
);

export default router;
