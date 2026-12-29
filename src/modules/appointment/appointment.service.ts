import {
  AppointmentStatus,
  Prisma,
  UserRole,
  UserStatus,
} from "@prisma/client";
import prisma from "../../config/prisma";
import AppError from "../../errors/AppError";
import {
  ICreateAppointment,
  IUpdateAppointmentStatus,
} from "./appointment.interface";
import { auditService } from "../audit/audit.service";

const createAppointment = async (
  patientId: string,
  payload: ICreateAppointment,
) => {
  // Check patient
  const patient = await prisma.user.findUnique({
    where: { id: patientId },
  });

  if (!patient || patient.role !== UserRole.PATIENT) {
    throw new AppError(403, "Only patients can book appointments");
  }

  if (patient.status !== UserStatus.ACTIVE) {
    throw new AppError(403, "Your account is not active");
  }

  // Validate appointment date
  const datePattern = /^\d{4}-\d{2}-\d{2}$/;

  if (!datePattern.test(payload.appointmentDate)) {
    throw new AppError(400, "Invalid appointment date");
  }

  const appointmentDate = new Date(`${payload.appointmentDate}T00:00:00.000Z`);

  if (
    Number.isNaN(appointmentDate.getTime()) ||
    appointmentDate.toISOString().slice(0, 10) !== payload.appointmentDate
  ) {
    throw new AppError(400, "Invalid appointment date");
  }

  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Dhaka",
  }).format(new Date());

  if (payload.appointmentDate < today) {
    throw new AppError(400, "Cannot book an appointment in the past");
  }

  // Check doctor
  const doctor = await prisma.doctor.findUnique({
    where: { id: payload.doctorId },
    include: { branch: true },
  });

  if (!doctor || !doctor.isAvailable || !doctor.branch.isActive) {
    throw new AppError(404, "Available doctor or branch not found");
  }

  // Check schedule
  const schedule = await prisma.doctorSchedule.findFirst({
    where: {
      id: payload.scheduleId,
      doctorId: payload.doctorId,
      isActive: true,
    },
  });

  if (!schedule) {
    throw new AppError(404, "Active doctor schedule not found");
  }

  // Check weekday
  const weekDays = [
    "SUNDAY",
    "MONDAY",
    "TUESDAY",
    "WEDNESDAY",
    "THURSDAY",
    "FRIDAY",
    "SATURDAY",
  ];

  const selectedDay = weekDays[appointmentDate.getUTCDay()];

  if (selectedDay !== schedule.dayOfWeek) {
    throw new AppError(400, "Doctor is not available on this day");
  }

  // Generate valid slots from schedule
  const toMinutes = (time: string) => {
    const [hours, minutes] = time.split(":").map(Number);
    return hours * 60 + minutes;
  };

  const startMinutes = toMinutes(schedule.startTime);
  const endMinutes = toMinutes(schedule.endTime);
  const requestedMinutes = toMinutes(payload.startTime);

  let isValidSlot = false;
  let appointmentEndMinutes = 0;

  for (
    let current = startMinutes;
    current + schedule.slotDuration <= endMinutes;
    current += schedule.slotDuration
  ) {
    if (current === requestedMinutes) {
      isValidSlot = true;
      appointmentEndMinutes = current + schedule.slotDuration;
      break;
    }
  }

  if (!isValidSlot) {
    throw new AppError(400, "Selected appointment slot is not available");
  }

  const formatTime = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;

    return `${String(hours).padStart(2, "0")}:${String(
      remainingMinutes,
    ).padStart(2, "0")}`;
  };

  const endTime = formatTime(appointmentEndMinutes);

  // Check patient's existing appointment
  const existingPatientAppointment = await prisma.appointment.findFirst({
    where: {
      patientId,
      appointmentDate,
      startTime: payload.startTime,
      status: AppointmentStatus.BOOKED,
    },
  });

  if (existingPatientAppointment) {
    throw new AppError(409, "You already have an appointment at this time");
  }

  // Create unique slot key
  const slotKey = `${doctor.id}_${payload.appointmentDate}_${payload.startTime}`;

  try {
    // Create appointment
    const appointment = await prisma.appointment.create({
      data: {
        patientId,
        doctorId: doctor.id,
        branchId: doctor.branchId,
        scheduleId: schedule.id,
        appointmentDate,
        startTime: payload.startTime,
        endTime,
        slotKey,
      },
      include: {
        doctor: {
          include: {
            user: {
              select: { id: true, name: true },
            },
          },
        },
        branch: true,
      },
    });

    // Create audit log
    await auditService.createAuditLog({
      userId: patientId,
      branchId: doctor.branchId,
      action: "CREATE",
      entity: "APPOINTMENT",
      entityId: appointment.id,
      description: "Patient booked an appointment",
    });

    return appointment;
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      throw new AppError(409, "This appointment slot is already booked");
    }

    throw error;
  }
};

const getMyAppointments = async (patientId: string) => {
  return prisma.appointment.findMany({
    where: { patientId },
    include: {
      doctor: {
        include: {
          user: {
            select: { id: true, name: true },
          },
        },
      },
      branch: {
        select: { id: true, name: true, address: true },
      },
      schedule: true,
    },
    orderBy: [{ appointmentDate: "desc" }, { startTime: "desc" }],
  });
};

const getDoctorAppointments = async (doctorId: string) => {
  const doctor = await prisma.doctor.findUnique({
    where: { userId: doctorId },
  });

  if (!doctor) {
    throw new AppError(404, "Doctor profile not found");
  }

  return prisma.appointment.findMany({
    where: { doctorId: doctor.id },
    include: {
      patient: {
        select: { id: true, name: true, email: true },
      },
      branch: {
        select: { id: true, name: true },
      },
    },
    orderBy: [{ appointmentDate: "asc" }, { startTime: "asc" }],
  });
};

const getAllAppointments = async () => {
  return prisma.appointment.findMany({
    include: {
      patient: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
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
      branch: {
        select: {
          id: true,
          name: true,
          address: true,
        },
      },
    },
    orderBy: [{ appointmentDate: "asc" }, { startTime: "asc" }],
  });
};

const updateAppointmentStatus = async (
  appointmentId: string,
  userId: string,
  userRole: string,
  payload: IUpdateAppointmentStatus,
) => {
  const appointment = await prisma.appointment.findUnique({
    where: { id: appointmentId },
  });

  if (!appointment) {
    throw new AppError(404, "Appointment not found");
  }

  if (appointment.status !== AppointmentStatus.BOOKED) {
    throw new AppError(400, "This appointment is already resolved");
  }

  if (payload.status === AppointmentStatus.CANCELLED) {
    if (userRole === UserRole.PATIENT && appointment.patientId !== userId) {
      throw new AppError(403, "You can only cancel your own appointment");
    }

    if (
      userRole !== UserRole.PATIENT &&
      userRole !== UserRole.ADMIN &&
      userRole !== UserRole.RECEPTIONIST
    ) {
      throw new AppError(
        403,
        "You do not have permission to cancel this appointment",
      );
    }

    return prisma.appointment.update({
      where: { id: appointmentId },
      data: {
        status: AppointmentStatus.CANCELLED,
        slotKey: null,
      },
    });
  }

  if (payload.status === AppointmentStatus.COMPLETED) {
    if (userRole === UserRole.DOCTOR) {
      const doctor = await prisma.doctor.findUnique({
        where: { userId },
      });

      if (!doctor || doctor.id !== appointment.doctorId) {
        throw new AppError(403, "You can only complete your own appointments");
      }
    } else if (
      userRole !== UserRole.ADMIN &&
      userRole !== UserRole.RECEPTIONIST
    ) {
      throw new AppError(
        403,
        "You do not have permission to complete this appointment",
      );
    }

    return prisma.appointment.update({
      where: { id: appointmentId },
      data: { status: AppointmentStatus.COMPLETED },
    });
  }

  throw new AppError(400, "Invalid appointment status");
};

export const appointmentService = {
  createAppointment,
  getMyAppointments,
  getDoctorAppointments,
  getAllAppointments,
  updateAppointmentStatus,
};
