
import { z } from "zod";

export const createManufacturerValidationSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Manufacturer name must be at least 2 characters")
    .max(120, "Manufacturer name cannot exceed 120 characters"),

  description: z
    .string()
    .trim()
    .max(500, "Description cannot exceed 500 characters")
    .nullable()
    .optional(),

  logo: z
    .string()
    .trim()
    .url("Please provide a valid logo URL")
    .nullable()
    .optional(),

  website: z
    .string()
    .trim()
    .url("Please provide a valid website URL")
    .nullable()
    .optional(),

  country: z
    .string()
    .trim()
    .min(2, "Country name must be at least 2 characters")
    .max(80, "Country name cannot exceed 80 characters")
    .nullable()
    .optional(),
});

export const updateManufacturerValidationSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2)
    .max(120)
    .optional(),

  description: z
    .string()
    .trim()
    .max(500)
    .nullable()
    .optional(),

  logo: z
    .string()
    .trim()
    .url()
    .nullable()
    .optional(),

  website: z
    .string()
    .trim()
    .url()
    .nullable()
    .optional(),

  country: z
    .string()
    .trim()
    .min(2)
    .max(80)
    .nullable()
    .optional(),

  isActive: z.boolean().optional(),
});

