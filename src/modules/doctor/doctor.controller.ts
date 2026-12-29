import { Request, Response } from "express";
import { doctorService } from "./doctor.service";
import catchAsync from "../../utils/catchAsync";

const createDoctor = catchAsync(async (req: Request, res: Response) => {
  const result = await doctorService.createDoctor(req.body);

  res.status(201).json({
    success: true,
    message: "Doctor created successfully",
    data: result,
  });
});

const getAllDoctors = catchAsync(async (_req: Request, res: Response) => {
  const result = await doctorService.getAllDoctors();

  res.status(200).json({
    success: true,
    message: "Doctors retrieved successfully",
    data: result,
  });
});

const getSingleDoctor = catchAsync(async (req: Request, res: Response) => {
  const result = await doctorService.getSingleDoctor(req.params.id);

  res.status(200).json({
    success: true,
    message: "Doctor retrieved successfully",
    data: result,
  });
});

const updateDoctor = catchAsync(async (req: Request, res: Response) => {
  const result = await doctorService.updateDoctor(req.params.id, req.body);

  res.status(200).json({
    success: true,
    message: "Doctor updated successfully",
    data: result,
  });
});

export const doctorController = {
  createDoctor,
  getAllDoctors,
  getSingleDoctor,
  updateDoctor,
};
