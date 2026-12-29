import { Request, Response, NextFunction } from "express";
import { Prisma } from "@prisma/client";
import { ZodError } from "zod";
import AppError from "../errors/AppError";

const globalErrorHandler = (
  error: any,
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  let statusCode = 500;
  let message = "Something went wrong";
  let errors = null;

  // Custom application errors
  if (error instanceof AppError) {
    statusCode = error.statusCode;
    message = error.message;
  }

  // Zod validation errors
  else if (error instanceof ZodError) {
    statusCode = 400;
    message = "Validation failed";
    errors = error.issues.map((issue) => ({
      field: issue.path.join("."),
      message: issue.message,
    }));
  }

  // Prisma known database errors
  else if (error instanceof Prisma.PrismaClientKnownRequestError) {
    switch (error.code) {
      case "P2002":
        statusCode = 409;
        message = "A record with this information already exists";
        break;

      case "P2025":
        statusCode = 404;
        message = "Requested record was not found";
        break;

      case "P2003":
        statusCode = 400;
        message = "Invalid related record reference";
        break;

      default:
        statusCode = 500;
        message = "Database operation failed";
    }
  }

  // Unexpected errors
  else if (error instanceof Error) {
    message =
      process.env.NODE_ENV === "production"
        ? "Internal server error"
        : error.message;
  }

  if (statusCode >= 500) {
    console.error("ERROR:", error);
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(errors && { errors }),
    ...(process.env.NODE_ENV !== "production" &&
      error instanceof Error && {
        stack: error.stack,
      }),
  });
};

export default globalErrorHandler;
