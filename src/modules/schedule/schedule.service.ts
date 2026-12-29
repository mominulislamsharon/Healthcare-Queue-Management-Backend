import prisma from "../../config/prisma";
import AppError from "../../errors/AppError";
import { ICreateSchedule, IUpdateSchedule } from "./schedule.interface";

const createSchedule = async (payload: ICreateSchedule) => {
  const doctor = await prisma.doctor.findUnique({
    where: { id: payload.doctorId },
  });

  if (!doctor || !doctor.isAvailable) {
    throw new AppError(404, "Available doctor not found");
  }

  const existingSchedules = await prisma.doctorSchedule.findMany({
    where: {
      doctorId: payload.doctorId,
      dayOfWeek: payload.dayOfWeek,
      isActive: true,
    },
  });

  const hasOverlap = existingSchedules.some(
    (schedule) =>
      payload.startTime < schedule.endTime &&
      payload.endTime > schedule.startTime,
  );

  if (hasOverlap) {
    throw new AppError(409, "This schedule overlaps with an existing schedule");
  }

  return prisma.doctorSchedule.create({
    data: payload,
    include: {
      doctor: {
        include: {
          user: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      },
    },
  });
};

const getDoctorSchedules = async (doctorId: string) => {
  const doctor = await prisma.doctor.findUnique({
    where: { id: doctorId },
  });

  if (!doctor) {
    throw new AppError(404, "Doctor not found");
  }

  return prisma.doctorSchedule.findMany({
    where: {
      doctorId,
      isActive: true,
    },
    orderBy: {
      dayOfWeek: "asc",
    },
  });
};

const updateSchedule = async (id: string, payload: IUpdateSchedule) => {
  const schedule = await prisma.doctorSchedule.findUnique({
    where: { id },
  });

  if (!schedule) {
    throw new AppError(404, "Schedule not found");
  }

  const updatedStart = payload.startTime ?? schedule.startTime;
  const updatedEnd = payload.endTime ?? schedule.endTime;
  const updatedDay = payload.dayOfWeek ?? schedule.dayOfWeek;

  if (updatedStart >= updatedEnd) {
    throw new AppError(400, "End time must be later than start time");
  }

  const existingSchedules = await prisma.doctorSchedule.findMany({
    where: {
      doctorId: schedule.doctorId,
      dayOfWeek: updatedDay,
      isActive: true,
      NOT: { id },
    },
  });

  const hasOverlap = existingSchedules.some(
    (item) => updatedStart < item.endTime && updatedEnd > item.startTime,
  );

  if (hasOverlap) {
    throw new AppError(409, "This schedule overlaps with an existing schedule");
  }

  return prisma.doctorSchedule.update({
    where: { id },
    data: payload,
  });
};

export const scheduleService = {
  createSchedule,
  getDoctorSchedules,
  updateSchedule,
};
