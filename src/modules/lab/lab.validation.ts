import { z } from "zod";

const createLabTestValidationSchema = z.object({
  body: z.object({
    name: z.string().min(2),
    code: z.string().min(2),
    description: z.string().optional(),
    price: z.number().positive(),
    branchId: z.string().uuid(),
  }),
});

const createLabOrderValidationSchema = z.object({
  body: z.object({
    patientId: z.string().uuid(),
    branchId: z.string().uuid(),
    appointmentId: z.string().uuid().optional(),
    testIds: z.array(z.string().uuid()).min(1),
  }),
});

const updateLabOrderStatusValidationSchema = z.object({
  body: z.object({
    status: z.enum([
      "SAMPLE_COLLECTED",
      "PROCESSING",
      "COMPLETED",
      "CANCELLED",
    ]),
  }),
});

const createLabReportValidationSchema = z.object({
  body: z.object({
    orderItemId: z.string().uuid(),
    result: z.string().min(1),
    remarks: z.string().optional(),
    reportUrl: z.string().url().optional(),
  }),
});

export const labValidation = {
  createLabTestValidationSchema,
  createLabOrderValidationSchema,
  updateLabOrderStatusValidationSchema,
  createLabReportValidationSchema,
};
