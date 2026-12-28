import { Router } from "express";
import { authController } from "./auth.controller";
import { authValidation } from "./auth.validation";
import authMiddleware from "../../middlewares/auth.middleware";

const router = Router();

router.post(
  "/register",
  (req, res, next) => {
    const result = authValidation.registerValidationSchema.safeParse({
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
  authController.register,
);

router.post(
  "/login",
  (req, res, next) => {
    const result = authValidation.loginValidationSchema.safeParse({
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
  authController.login,
);

router.get("/me", authMiddleware, authController.getMe);

router.post("/logout", authMiddleware, authController.logout);

export default router;
