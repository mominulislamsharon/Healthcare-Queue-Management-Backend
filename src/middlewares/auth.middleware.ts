import { NextFunction, Request, Response } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";
import AppError from "../errors/AppError";
import catchAsync from "../utils/catchAsync";
import prisma from "../config/prisma";

declare global {
  namespace Express {
    interface Request {
      user?: {
        userId: string;
        role: string;
      };
    }
  }
}

const authMiddleware = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const token =
      req.cookies?.accessToken ||
      req.headers.authorization?.startsWith("Bearer ")
        ? req.cookies?.accessToken || req.headers.authorization?.split(" ")[1]
        : null;

    if (!token) {
      throw new AppError(401, "You are not authorized");
    }

    const secret = process.env.JWT_ACCESS_SECRET;

    if (!secret) {
      throw new AppError(500, "JWT secret is not configured");
    }

    const decoded = jwt.verify(token, secret) as JwtPayload & {
      userId: string;
      role: string;
    };

    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: {
        id: true,
        role: true,
        status: true,
      },
    });

    if (!user || user.status !== "ACTIVE") {
      throw new AppError(401, "Invalid or inactive user");
    }

    req.user = {
      userId: user.id,
      role: user.role,
    };

    next();
  },
);

export default authMiddleware;
