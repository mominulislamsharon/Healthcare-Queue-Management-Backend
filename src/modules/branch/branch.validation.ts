import { z } from "zod";

const createBranchValidationSchema = z.object({
  body: z.object({
    name: z.string().min(2, "Branch name is required"),
    address: z.string().min(5, "Address is required"),
    phone: z.string().optional(),
  }),
});

const updateBranchValidationSchema = z.object({
  body: z.object({
    name: z.string().min(2).optional(),
    address: z.string().min(5).optional(),
    phone: z.string().optional(),
    isActive: z.boolean().optional(),
  }),
});

export const branchValidation = {
  createBranchValidationSchema,
  updateBranchValidationSchema,
};
