import { UserRole } from "@prisma/client";
import { IDashboardStats } from "./dashboard.interface";
import prisma from "../../config/prisma";

const getDashboardStats = async (): Promise<IDashboardStats> => {
  const [totalPatients, totalDoctors, totalAppointments, totalLabOrders] =
    await prisma.$transaction([
      prisma.user.count({
        where: {
          role: UserRole.PATIENT,
        },
      }),
      prisma.doctor.count(),
      prisma.appointment.count(),
      prisma.labOrder.count(),
    ]);

  return {
    totalPatients,
    totalDoctors,
    totalAppointments,
    totalLabOrders,
  };
};

export const dashboardService = {
  getDashboardStats,
};
