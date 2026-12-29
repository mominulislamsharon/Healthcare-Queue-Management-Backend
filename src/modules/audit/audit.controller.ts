import { Request, Response } from "express";
import catchAsync from "../../utils/catchAsync";
import { auditService } from "./audit.service";

const getAuditLogs = catchAsync(async (req: Request, res: Response) => {
  const result = await auditService.getAuditLogs({
    branchId: req.query.branchId as string,
    userId: req.query.userId as string,
    entity: req.query.entity as string,
  });

  res.status(200).json({
    success: true,
    message: "Audit logs retrieved successfully",
    data: result,
  });
});

export const auditController = {
  getAuditLogs,
};
