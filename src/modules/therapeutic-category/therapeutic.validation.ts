import { z } from "zod";

export const createTherapeuticCategoryZodSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters"),
  nameKey: z
    .string()
    .trim()
    .min(2, "Name key must be at least 2 characters")
    .optional(),
  slug: z
    .string()
    .trim()
    .min(2, "Slug must be at least 2 characters")
    .optional(),
  description: z.string().trim().nullable().optional(),
  icon: z.string().trim().nullable().optional(),
  isActive: z.boolean().optional(),
  parentId: z
    .string()
    .trim()
    .uuid("Invalid parent category ID")
    .nullable()
    .optional(),
});






export const updateTherapeuticCategoryZodSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .optional(),
  nameKey: z
    .string()
    .trim()
    .min(2, "Name key must be at least 2 characters")
    .optional(),
  slug: z
    .string()
    .trim()
    .min(2, "Slug must be at least 2 characters")
    .optional(),
  description: z.string().trim().nullable().optional(),
  icon: z.string().trim().nullable().optional(),
  isActive: z.boolean().optional(),
  parentId: z
    .string()
    .trim()
    .uuid("Invalid parent category ID")
    .nullable()
    .optional(),
});