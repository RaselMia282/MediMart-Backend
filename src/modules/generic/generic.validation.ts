import { z } from "zod";

const optionalNullableDescription = z
  .string()
  .trim()
  .max(1000, "Description must not exceed 1000 characters")
  .nullable()
  .optional();

export const createGenericZodSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Generic name must be at least 2 characters")
    .max(150, "Generic name must not exceed 150 characters"),
  nameKey: z
    .string()
    .trim()
    .min(2, "Name key must be at least 2 characters")
    .max(150, "Name key must not exceed 150 characters")
    .optional(),
  slug: z
    .string()
    .trim()
    .min(2, "Slug must be at least 2 characters")
    .max(160, "Slug must not exceed 160 characters")
    .optional(),
  description: optionalNullableDescription,
  isActive: z.boolean().optional(),
});

export const updateGenericZodSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Generic name must be at least 2 characters")
    .max(150, "Generic name must not exceed 150 characters")
    .optional(),
  nameKey: z
    .string()
    .trim()
    .min(2, "Name key must be at least 2 characters")
    .max(150, "Name key must not exceed 150 characters")
    .optional(),
  slug: z
    .string()
    .trim()
    .min(2, "Slug must be at least 2 characters")
    .max(160, "Slug must not exceed 160 characters")
    .optional(),
  description: optionalNullableDescription,
  isActive: z.boolean().optional(),
});