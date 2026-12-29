import { z } from "zod";
import { QueueStatus } from "@prisma/client";

const checkInValidationSchema = z.object({
  body: z.object({
    appointmentId: z.string().uuid("Invalid appointment ID"),
  }),
});

const updateQueueStatusValidationSchema = z.object({
  body: z.object({
    status: z.enum([
      QueueStatus.CALLED,
      QueueStatus.IN_PROGRESS,
      QueueStatus.COMPLETED,
      QueueStatus.SKIPPED,
    ]),
  }),
});

export const queueValidation = {
  checkInValidationSchema,
  updateQueueStatusValidationSchema,
};
