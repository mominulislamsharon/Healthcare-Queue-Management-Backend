
import { Request, Response } from "express";
import { branchService } from "./branch.service";
import catchAsync from "../../utils/catchAsync";

const createBranch = catchAsync(async (req: Request, res: Response) => {
  const result = await branchService.createBranch(req.body);

  res.status(201).json({
    success: true,
    message: "Branch created successfully",
    data: result,
  });
});

const getAllBranches = catchAsync(async (req: Request, res: Response) => {
  const result = await branchService.getAllBranches();

  res.status(200).json({
    success: true,
    message: "Branches retrieved successfully",
    data: result,
  });
});

const getSingleBranch = catchAsync(async (req: Request, res: Response) => {
  const result = await branchService.getSingleBranch(req.params.id);

  res.status(200).json({
    success: true,
    message: "Branch retrieved successfully",
    data: result,
  });
});

const updateBranch = catchAsync(async (req: Request, res: Response) => {
  const result = await branchService.updateBranch(req.params.id, req.body);

  res.status(200).json({
    success: true,
    message: "Branch updated successfully",
    data: result,
  });
});

export const branchController = {
  createBranch,
  getAllBranches,
  getSingleBranch,
  updateBranch,
};
