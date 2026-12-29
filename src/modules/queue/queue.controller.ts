import { Request, Response } from "express";
import catchAsync from "../../utils/catchAsync";
import queueService from "./queue.service";
import { UserRole } from "@prisma/client";

const checkIn = catchAsync(async (req: Request, res: Response) => {
  const result = await queueService.checkIn(req.body);

  res.status(201).json({
    success: true,
    message: "Patient checked in successfully",
    data: result,
  });
});

const getMyQueue = catchAsync(async (req: Request, res: Response) => {
  const result = await queueService.getMyQueue(req.user!.userId);

  res.status(200).json({
    success: true,
    message: "Your queue entries retrieved successfully",
    data: result,
  });
});

const getDoctorQueue = catchAsync(async (req: Request, res: Response) => {
  const result = await queueService.getDoctorQueue(
    req.params.doctorId,
    req.query.date as string,
    req.user!.userId,
    req.user!.role as UserRole,
  );

  res.status(200).json({
    success: true,
    message: "Doctor queue retrieved successfully",
    data: result,
  });
});

const updateQueueStatus = catchAsync(async (req: Request, res: Response) => {
  const result = await queueService.updateQueueStatus(
    req.params.id,
    req.user!.userId,
    req.user!.role as UserRole,
    req.body,
  );

  res.status(200).json({
    success: true,
    message: "Queue status updated successfully",
    data: result,
  });
});

const queueController = {
  checkIn,
  getMyQueue,
  getDoctorQueue,
  updateQueueStatus,
};

export default queueController;
