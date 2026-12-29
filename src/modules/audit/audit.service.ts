import prisma from "../../config/prisma";

interface ICreateAuditLog {
  userId: string;
  branchId?: string;
  action: string;
  entity: string;
  entityId?: string;
  description?: string;
  ipAddress?: string;
}

const createAuditLog = async (payload: ICreateAuditLog) => {
  return prisma.auditLog.create({
    data: payload,
  });
};

const getAuditLogs = async (filters: {
  branchId?: string;
  userId?: string;
  entity?: string;
}) => {
  return prisma.auditLog.findMany({
    where: {
      ...(filters.branchId ? { branchId: filters.branchId } : {}),
      ...(filters.userId ? { userId: filters.userId } : {}),
      ...(filters.entity ? { entity: filters.entity } : {}),
    },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
        },
      },
      branch: {
        select: {
          id: true,
          name: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
    take: 100,
  });
};

export const auditService = {
  createAuditLog,
  getAuditLogs,
};
