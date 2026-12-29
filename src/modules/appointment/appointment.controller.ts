import { Request, Response } from "express";
import catchAsync from "../../utils/catchAsync";
import { appointmentService } from "./appointment.service";

const createAppointment = catchAsync(async (req: Request, res: Response) => {
  const result = await appointmentService.createAppointment(
    req.user!.userId,
    req.body,
  );

  res.status(201).json({
    success: true,
    message: "Appointment booked successfully",
    data: result,
  });
});

const getMyAppointments = catchAsync(async (req: Request, res: Response) => {
  const result = await appointmentService.getMyAppointments(req.user!.userId);

  res.status(200).json({
    success: true,
    message: "Your appointments retrieved successfully",
    data: result,
  });
});

const getDoctorAppointments = catchAsync(
  async (req: Request, res: Response) => {
    const result = await appointmentService.getDoctorAppointments(
      req.user!.userId,
    );

    res.status(200).json({
      success: true,
      message: "Doctor appointments retrieved successfully",
      data: result,
    });
  },
);

const getAllAppointments = catchAsync(async (req: Request, res: Response) => {
  const result = await appointmentService.getAllAppointments();

  res.status(200).json({
    success: true,
    message: "All appointments retrieved successfully",
    data: result,
  });
});

const updateAppointmentStatus = catchAsync(
  async (req: Request, res: Response) => {
    const result = await appointmentService.updateAppointmentStatus(
      req.params.id,
      req.user!.userId,
      req.user!.role,
      req.body,
    );

    res.status(200).json({
      success: true,
      message: "Appointment status updated successfully",
      data: result,
    });
  },
);

export const appointmentController = {
  createAppointment,
  getMyAppointments,
  getDoctorAppointments,
  getAllAppointments,
  updateAppointmentStatus,
};
