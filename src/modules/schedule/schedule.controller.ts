import { Request, Response } from "express";
import { scheduleService } from "./schedule.service";
import catchAsync from "../../utils/catchAsync";

const createSchedule = catchAsync(async (req: Request, res: Response) => {
  const result = await scheduleService.createSchedule(req.body);

  res.status(201).json({
    success: true,
    message: "Doctor schedule created successfully",
    data: result,
  });
});

const getDoctorSchedules = catchAsync(async (req: Request, res: Response) => {
  const result = await scheduleService.getDoctorSchedules(req.params.doctorId);

  res.status(200).json({
    success: true,
    message: "Doctor schedules retrieved successfully",
    data: result,
  });
});

const updateSchedule = catchAsync(async (req: Request, res: Response) => {
  const result = await scheduleService.updateSchedule(req.params.id, req.body);

  res.status(200).json({
    success: true,
    message: "Doctor schedule updated successfully",
    data: result,
  });
});

export const scheduleController = {
  createSchedule,
  getDoctorSchedules,
  updateSchedule,
};
