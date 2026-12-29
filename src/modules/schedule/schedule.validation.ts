import { z } from "zod";
import { WeekDay } from "@prisma/client";

const timeValidation = z
  .string()
  .regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Time must be in HH:mm format");

const createScheduleValidationSchema = z.object({
  body: z
    .object({
      doctorId: z.string().uuid("Invalid doctor ID"),
      dayOfWeek: z.nativeEnum(WeekDay),
      startTime: timeValidation,
      endTime: timeValidation,
      slotDuration: z.number().int().min(5).max(120).default(30),
    })
    .refine((data) => data.startTime < data.endTime, {
      message: "End time must be later than start time",
      path: ["endTime"],
    }),
});

const updateScheduleValidationSchema = z.object({
  body: z.object({
    dayOfWeek: z.nativeEnum(WeekDay).optional(),
    startTime: timeValidation.optional(),
    endTime: timeValidation.optional(),
    slotDuration: z.number().int().min(5).max(120).optional(),
    isActive: z.boolean().optional(),
  }),
});

export const scheduleValidation = {
  createScheduleValidationSchema,
  updateScheduleValidationSchema,
};
