import { z } from "zod";

export const createDosageFormSchema = z.object({
  name: z
    .string({ error: "Dosage form name is required" })
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(80, "Name must be at most 80 characters"),

  description: z
    .string()
    .trim()
    .max(300, "Description must be at most 300 characters")
    .optional()
    .nullable(),

  isActive: z.boolean().optional(),
});

export const updateDosageFormZodSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .optional(),
  slug: z
    .string()
    .trim()
    .min(2, "Slug must be at least 2 characters")
    .optional(),
  description: z.string().trim().nullable().optional(),
  isActive: z.boolean().optional(),
});
