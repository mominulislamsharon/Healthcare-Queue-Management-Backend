import { AppointmentStatus, LabOrderStatus, UserRole } from "@prisma/client";
import prisma from "../../config/prisma";
import AppError from "../../errors/AppError";
import {
  ICreateLabOrder,
  ICreateLabReport,
  ICreateLabTest,
  IUpdateLabOrderStatus,
} from "./lab.interface";

// Create Lab Test
const createLabTest = async (payload: ICreateLabTest) => {
  const branch = await prisma.branch.findUnique({
    where: { id: payload.branchId },
  });

  if (!branch || !branch.isActive) {
    throw new AppError(404, "Active branch not found");
  }

  return prisma.labTest.create({
    data: payload,
  });
};

// Get Active Lab Tests
const getLabTests = async (branchId?: string) => {
  return prisma.labTest.findMany({
    where: {
      isActive: true,
      ...(branchId ? { branchId } : {}),
    },
    include: {
      branch: {
        select: {
          id: true,
          name: true,
        },
      },
    },
    orderBy: { name: "asc" },
  });
};

// Create Lab Order
const createLabOrder = async (
  payload: ICreateLabOrder,
  createdById: string,
) => {
  const patient = await prisma.user.findUnique({
    where: { id: payload.patientId },
  });

  if (
    !patient ||
    patient.role !== UserRole.PATIENT ||
    patient.status !== "ACTIVE"
  ) {
    throw new AppError(404, "Active patient not found");
  }

  const branch = await prisma.branch.findUnique({
    where: { id: payload.branchId },
  });

  if (!branch || !branch.isActive) {
    throw new AppError(404, "Active branch not found");
  }

  if (payload.appointmentId) {
    const appointment = await prisma.appointment.findUnique({
      where: { id: payload.appointmentId },
    });

    if (
      !appointment ||
      appointment.patientId !== payload.patientId ||
      appointment.branchId !== payload.branchId ||
      appointment.status !== AppointmentStatus.BOOKED
    ) {
      throw new AppError(400, "Invalid appointment for this lab order");
    }
  }

  const tests = await prisma.labTest.findMany({
    where: {
      id: { in: payload.testIds },
      branchId: payload.branchId,
      isActive: true,
    },
  });

  if (tests.length !== payload.testIds.length) {
    throw new AppError(400, "One or more lab tests are invalid or unavailable");
  }

  return prisma.labOrder.create({
    data: {
      patientId: payload.patientId,
      branchId: payload.branchId,
      appointmentId: payload.appointmentId,
      createdById,
      tests: {
        create: tests.map((test) => ({
          testId: test.id,
          price: test.price,
        })),
      },
    },
    include: {
      patient: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
      branch: true,
      tests: {
        include: {
          test: true,
        },
      },
    },
  });
};

// Get Patient's Lab Orders
const getMyLabOrders = async (patientId: string) => {
  return prisma.labOrder.findMany({
    where: { patientId },
    include: {
      branch: {
        select: {
          id: true,
          name: true,
        },
      },
      tests: {
        include: {
          test: true,
          report: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });
};

// Update Lab Order Status
const updateLabOrderStatus = async (
  orderId: string,
  userId: string,
  role: UserRole,
  payload: IUpdateLabOrderStatus,
) => {
  const allowedRoles: UserRole[] = [
    UserRole.ADMIN,
    UserRole.RECEPTIONIST,
    UserRole.LAB_TECHNICIAN,
  ];

  if (!allowedRoles.includes(role)) {
    throw new AppError(403, "You are not authorized");
  }

  const order = await prisma.labOrder.findUnique({
    where: { id: orderId },
    include: {
      tests: {
        include: {
          report: true,
        },
      },
    },
  });

  if (!order) {
    throw new AppError(404, "Lab order not found");
  }

  const currentStatus = order.status;
  const nextStatus = payload.status;

  const allowedTransitions: Record<string, string[]> = {
    ORDERED: ["SAMPLE_COLLECTED", "CANCELLED"],
    SAMPLE_COLLECTED: ["PROCESSING", "CANCELLED"],
    PROCESSING: ["COMPLETED", "CANCELLED"],
    COMPLETED: [],
    CANCELLED: [],
  };

  if (!allowedTransitions[currentStatus]?.includes(nextStatus)) {
    throw new AppError(
      400,
      `Cannot change status from ${currentStatus} to ${nextStatus}`,
    );
  }

  if (nextStatus === "COMPLETED") {
    const allReportsCreated = order.tests.every((item) => item.report !== null);

    if (!allReportsCreated) {
      throw new AppError(
        400,
        "Create reports for all tests before completing the order",
      );
    }
  }

  return prisma.labOrder.update({
    where: { id: orderId },
    data: {
      status: nextStatus,
      handledById: userId,
      ...(nextStatus === "SAMPLE_COLLECTED"
        ? { sampleCollectedAt: new Date() }
        : {}),
      ...(nextStatus === "COMPLETED" ? { completedAt: new Date() } : {}),
    },
    include: {
      tests: {
        include: {
          test: true,
          report: true,
        },
      },
    },
  });
};

// Create Lab Report
const createLabReport = async (
  payload: ICreateLabReport,
  createdById: string,
  role: UserRole,
) => {
  const allowedRoles: UserRole[] = [UserRole.ADMIN, UserRole.LAB_TECHNICIAN];

  if (!allowedRoles.includes(role)) {
    throw new AppError(403, "You are not authorized to create reports");
  }

  const orderItem = await prisma.labOrderItem.findUnique({
    where: { id: payload.orderItemId },
    include: {
      order: true,
    },
  });

  if (!orderItem) {
    throw new AppError(404, "Lab order item not found");
  }

  if (orderItem.order.status !== LabOrderStatus.PROCESSING) {
    throw new AppError(
      400,
      "Reports can only be created while the order is processing",
    );
  }

  const existingReport = await prisma.labReport.findUnique({
    where: { orderItemId: payload.orderItemId },
  });

  if (existingReport) {
    throw new AppError(409, "Report already exists for this test");
  }

  return prisma.labReport.create({
    data: {
      ...payload,
      createdById,
    },
    include: {
      orderItem: {
        include: {
          test: true,
          order: true,
        },
      },
    },
  });
};

export const labService = {
  createLabTest,
  getLabTests,
  createLabOrder,
  getMyLabOrders,
  updateLabOrderStatus,
  createLabReport,
};
