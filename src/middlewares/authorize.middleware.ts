import { NextFunction, Request, Response } from "express";
import { UserRole } from "@prisma/client";
import AppError from "../errors/AppError";

const authorizeRoles = (...allowedRoles: UserRole[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(new AppError(401, "You are not authorized"));
    }

    if (!allowedRoles.includes(req.user.role as UserRole)) {
      return next(
        new AppError(403, "You do not have permission to access this resource"),
      );
    }

    next();
  };
};

export default authorizeRoles;
