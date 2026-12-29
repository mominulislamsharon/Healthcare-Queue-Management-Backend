import { z } from "zod";

const createDoctorValidationSchema = z.object({
  body: z.object({
    userId: z.string().uuid("Invalid user ID"),
    branchId: z.string().uuid("Invalid branch ID"),
    specialization: z.string().min(2, "Specialization is required"),
    qualification: z.string().optional(),
    consultationFee: z.coerce.number().min(0, "Fee cannot be negative"),
  }),
});

const updateDoctorValidationSchema = z.object({
  body: z.object({
    branchId: z.string().uuid().optional(),
    specialization: z.string().min(2).optional(),
    qualification: z.string().optional(),
    consultationFee: z.coerce.number().min(0).optional(),
    isAvailable: z.boolean().optional(),
  }),
});

export const doctorValidation = {
  createDoctorValidationSchema,
  updateDoctorValidationSchema,
};
