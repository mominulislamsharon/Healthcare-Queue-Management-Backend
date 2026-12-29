import { Request, Response } from "express";
import { UserRole } from "@prisma/client";
import catchAsync from "../../utils/catchAsync";
import { labService } from "./lab.service";

const createLabTest = catchAsync(async (req: Request, res: Response) => {
  const result = await labService.createLabTest(req.body);

  res.status(201).json({
    success: true,
    message: "Lab test created successfully",
    data: result,
  });
});

const getLabTests = catchAsync(async (req: Request, res: Response) => {
  const branchId = req.query.branchId as string | undefined;
  const result = await labService.getLabTests(branchId);

  res.status(200).json({
    success: true,
    message: "Lab tests retrieved successfully",
    data: result,
  });
});

const createLabOrder = catchAsync(async (req: Request, res: Response) => {
  const result = await labService.createLabOrder(req.body, req.user!.userId);

  res.status(201).json({
    success: true,
    message: "Lab order created successfully",
    data: result,
  });
});

const getMyLabOrders = catchAsync(async (req: Request, res: Response) => {
  const result = await labService.getMyLabOrders(req.user!.userId);

  res.status(200).json({
    success: true,
    message: "My lab orders retrieved successfully",
    data: result,
  });
});

const updateLabOrderStatus = catchAsync(async (req: Request, res: Response) => {
  const result = await labService.updateLabOrderStatus(
    req.params.id,
    req.user!.userId,
    req.user!.role as UserRole,
    req.body,
  );

  res.status(200).json({
    success: true,
    message: "Lab order status updated successfully",
    data: result,
  });
});

const createLabReport = catchAsync(async (req: Request, res: Response) => {
  const result = await labService.createLabReport(
    req.body,
    req.user!.userId,
    req.user!.role as UserRole,
  );

  res.status(201).json({
    success: true,
    message: "Lab report created successfully",
    data: result,
  });
});

export const labController = {
  createLabTest,
  getLabTests,
  createLabOrder,
  getMyLabOrders,
  updateLabOrderStatus,
  createLabReport,
};
