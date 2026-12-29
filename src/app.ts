import express, { Application, Request, Response } from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import notFound from "./middlewares/notFound";
import globalErrorHandler from "./middlewares/globalErrorHandler";
import authRoutes from "./modules/auth/auth.route";
import branchRoutes from "./modules/branch/branch.route";
import doctorRoutes from "./modules/doctor/doctor.route";
import scheduleRoutes from "./modules/schedule/schedule.route";
import appointmentRoutes from "./modules/appointment/appointment.route";
import queueRoutes from "./modules/queue/queue.route";
import labRoutes from "./modules/lab/lab.route";
import auditRoutes from "./modules/audit/audit.route";
import dashboardRoutes from "./modules/dashboard/dashboard.route";

const app: Application = express();

// Middleware
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
    credentials: true,
  }),
);

app.use(express.json());
app.use(cookieParser());

app.use("/api/auth", authRoutes);
app.use("/api/branches", branchRoutes);
app.use("/api/doctors", doctorRoutes);
app.use("/api/schedules", scheduleRoutes);
app.use("/api/appointments", appointmentRoutes);
app.use("/api/queue", queueRoutes);
app.use("/api/lab", labRoutes);
app.use("/api/audit-logs", auditRoutes);
app.use("/api/dashboard", dashboardRoutes);

// Health check route
app.get("/", (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: "Borno Healthcare Management API is running!",
  });
});

app.use(notFound);
app.use(globalErrorHandler);

export default app;
