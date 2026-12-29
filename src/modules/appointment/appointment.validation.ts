import { z } from "zod";

const createAppointmentValidationSchema = z.object({
  body: z.object({
    doctorId: z.string().uuid("Invalid doctor ID"),
    scheduleId: z.string().uuid("Invalid schedule ID"),
    appointmentDate: z.string().date("Invalid appointment date"),
    startTime: z
      .string()
      .regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Time must be in HH:mm format"),
  }),
});

const updateAppointmentStatusValidationSchema = z.object({
  body: z.object({
    status: z.enum(["COMPLETED", "CANCELLED"]),
  }),
});

export const appointmentValidation = {
  createAppointmentValidationSchema,
  updateAppointmentStatusValidationSchema,
};
