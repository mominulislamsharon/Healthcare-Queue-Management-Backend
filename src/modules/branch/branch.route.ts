import { Router } from "express";
import { UserRole } from "@prisma/client";
import { branchController } from "./branch.controller";
import { branchValidation } from "./branch.validation";
import authMiddleware from "../../middlewares/auth.middleware";
import authorizeRoles from "../../middlewares/authorize.middleware";

const router = Router();

router.get("/", authMiddleware, branchController.getAllBranches);

router.get("/:id", authMiddleware, branchController.getSingleBranch);

router.post(
  "/",
  authMiddleware,
  authorizeRoles(UserRole.ADMIN),
  (req, res, next) => {
    const result = branchValidation.createBranchValidationSchema.safeParse({
      body: req.body,
    });

    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: result.error.issues,
      });
    }

    req.body = result.data.body;
    next();
  },
  branchController.createBranch,
);

router.patch(
  "/:id",
  authMiddleware,
  authorizeRoles(UserRole.ADMIN),
  (req, res, next) => {
    const result = branchValidation.updateBranchValidationSchema.safeParse({
      body: req.body,
    });

    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: result.error.issues,
      });
    }

    req.body = result.data.body;
    next();
  },
  branchController.updateBranch,
);

export default router;
