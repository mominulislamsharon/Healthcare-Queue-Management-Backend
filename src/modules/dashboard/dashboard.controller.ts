import { Request, Response } from "express";
import catchAsync from "../../utils/catchAsync";
import { dashboardService } from "./dashboard.service";

const getDashboardStats = catchAsync(async (req: Request, res: Response) => {
  const result = await dashboardService.getDashboardStats();

  res.status(200).json({
    success: true,
    message: "Dashboard statistics retrieved successfully",
    data: result,
  });
});

export const dashboardController = {
  getDashboardStats,
};
