import {
  AppointmentStatus,
  Prisma,
  QueueStatus,
  UserRole,
} from "@prisma/client";
import prisma from "../../config/prisma";
import AppError from "../../errors/AppError";
import { ICheckIn, IUpdateQueueStatus } from "./queue.interface";
import { auditService } from "../audit/audit.service";

const checkIn = async (payload: ICheckIn) => {
  const appointment = await prisma.appointment.findUnique({
    where: { id: payload.appointmentId },
    include: {
      doctor: true,
      branch: true,
    },
  });

  if (!appointment) {
    throw new AppError(404, "Appointment not found");
  }

  if (appointment.status !== AppointmentStatus.BOOKED) {
    throw new AppError(400, "Only booked appointments can be checked in");
  }

  const existingEntry = await prisma.queueEntry.findUnique({
    where: { appointmentId: payload.appointmentId },
  });

  if (existingEntry) {
    throw new AppError(409, "Appointment is already checked in");
  }

  const queueDate = new Date(appointment.appointmentDate);
  queueDate.setUTCHours(0, 0, 0, 0);

  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const queueEntry = await prisma.$transaction(
        async (tx) => {
          const lastEntry = await tx.queueEntry.findFirst({
            where: {
              doctorId: appointment.doctorId,
              queueDate,
            },
            orderBy: {
              serialNumber: "desc",
            },
            select: {
              serialNumber: true,
            },
          });

          const serialNumber = (lastEntry?.serialNumber || 0) + 1;

          return tx.queueEntry.create({
            data: {
              appointmentId: appointment.id,
              doctorId: appointment.doctorId,
              branchId: appointment.branchId,
              queueDate,
              serialNumber,
            },
            include: {
              appointment: {
                include: {
                  patient: {
                    select: {
                      id: true,
                      name: true,
                      email: true,
                    },
                  },
                },
              },
              doctor: {
                include: {
                  user: {
                    select: {
                      name: true,
                    },
                  },
                },
              },
              branch: true,
            },
          });
        },
        {
          isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
        },
      );

      await auditService.createAuditLog({
        userId: appointment.patientId,
        branchId: appointment.branchId,
        action: "CREATE",
        entity: "QUEUE",
        entityId: queueEntry.id,
        description: `Patient checked in. Queue serial: ${queueEntry.serialNumber}`,
      });

      return queueEntry;
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        (error.code === "P2034" || error.code === "P2002")
      ) {
        const alreadyCheckedIn = await prisma.queueEntry.findUnique({
          where: { appointmentId: payload.appointmentId },
        });

        if (alreadyCheckedIn) {
          throw new AppError(409, "Appointment is already checked in");
        }

        if (attempt < 3) {
          continue;
        }
      }

      throw error;
    }
  }

  throw new AppError(409, "Could not generate queue serial. Please try again");
};

const getMyQueue = async (userId: string) => {
  return prisma.queueEntry.findMany({
    where: {
      appointment: {
        patientId: userId,
      },
    },
    include: {
      appointment: true,
      doctor: {
        include: {
          user: {
            select: {
              name: true,
            },
          },
        },
      },
      branch: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  });
};

const getDoctorQueue = async (
  doctorId: string,
  date: string,
  userId: string,
  role: UserRole,
) => {
  const parsedDate = new Date(`${date}T00:00:00.000Z`);

  if (
    Number.isNaN(parsedDate.getTime()) ||
    parsedDate.toISOString().slice(0, 10) !== date
  ) {
    throw new AppError(400, "Invalid queue date");
  }

  if (role === UserRole.DOCTOR) {
    const doctor = await prisma.doctor.findUnique({
      where: { userId },
    });

    if (!doctor || doctor.id !== doctorId) {
      throw new AppError(403, "You can only view your own queue");
    }
  }

  return prisma.queueEntry.findMany({
    where: {
      doctorId,
      queueDate: parsedDate,
    },
    include: {
      appointment: {
        include: {
          patient: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      },
      doctor: {
        include: {
          user: {
            select: {
              name: true,
            },
          },
        },
      },
      branch: true,
    },
    orderBy: {
      serialNumber: "asc",
    },
  });
};

const updateQueueStatus = async (
  queueId: string,
  userId: string,
  role: UserRole,
  payload: IUpdateQueueStatus,
) => {
  const queueEntry = await prisma.queueEntry.findUnique({
    where: { id: queueId },
  });

  if (!queueEntry) {
    throw new AppError(404, "Queue entry not found");
  }

  if (role === UserRole.DOCTOR) {
    const doctor = await prisma.doctor.findUnique({
      where: { userId },
    });

    if (!doctor || doctor.id !== queueEntry.doctorId) {
      throw new AppError(403, "You can only update your own queue");
    }
  }

  const allowedTransitions: Record<QueueStatus, QueueStatus[]> = {
    WAITING: [QueueStatus.CALLED, QueueStatus.SKIPPED],
    CALLED: [QueueStatus.IN_PROGRESS, QueueStatus.SKIPPED],
    IN_PROGRESS: [QueueStatus.COMPLETED],
    COMPLETED: [],
    SKIPPED: [],
  };

  if (!allowedTransitions[queueEntry.status].includes(payload.status)) {
    throw new AppError(
      400,
      `Cannot change queue status from ${queueEntry.status} to ${payload.status}`,
    );
  }

  const updateData: Prisma.QueueEntryUpdateInput = {
    status: payload.status,
  };

  if (payload.status === QueueStatus.CALLED) {
    updateData.calledAt = new Date();
  }

  if (payload.status === QueueStatus.COMPLETED) {
    updateData.completedAt = new Date();
  }

  const updatedEntry = await prisma.queueEntry.update({
    where: { id: queueId },
    data: updateData,
    include: {
      appointment: {
        include: {
          patient: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      },
      doctor: {
        include: {
          user: {
            select: {
              name: true,
            },
          },
        },
      },
      branch: true,
    },
  });

  await auditService.createAuditLog({
    userId,
    branchId: queueEntry.branchId,
    action: "UPDATE",
    entity: "QUEUE",
    entityId: queueEntry.id,
    description: `Queue status changed from ${queueEntry.status} to ${payload.status}`,
  });

  return updatedEntry;
};

const queueService = {
  checkIn,
  getMyQueue,
  getDoctorQueue,
  updateQueueStatus,
};

export default queueService;
