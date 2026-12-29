import { AppointmentStatus } from "@prisma/client";

export interface ICreateAppointment {
  doctorId: string;
  scheduleId: string;
  appointmentDate: string;
  startTime: string;
}

export interface IUpdateAppointmentStatus {
  status: Exclude<AppointmentStatus, "BOOKED">;
}
