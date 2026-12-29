import { Router } from "express";
import { UserRole } from "@prisma/client";
import authMiddleware from "../../middlewares/auth.middleware";
import authorizeRoles from "../../middlewares/authorize.middleware";
import { auditController } from "./audit.controller";

const router = Router();

router.get(
  "/",
  authMiddleware,
  authorizeRoles(UserRole.ADMIN),
  auditController.getAuditLogs,
);

export default router;
