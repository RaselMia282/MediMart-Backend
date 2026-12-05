import { prisma } from "../../lib/prisma";
import { ICreateTherapeuticCategory } from "./therapeutic.interface";

// Normalize category name
const normalizeName = (name: string) => {
  return name.trim().toLowerCase().replace(/\s+/g, " ");
};

// Generate slug
const makeSlug = (name: string) => {
  return name
    .trim()
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
};

const createTherapeuticCategoryIntoDB = async (
  payload: ICreateTherapeuticCategory,
) => {
  const name = payload.name.trim();
  const nameKey = normalizeName(name);
  const slug = makeSlug(name);

  // 1. Check valid slug
  if (!slug) {
    throw new Error("Invalid category name for slug generation");
  }

  // 2. Check duplicate name
  const existingCategory = await prisma.therapeuticCategory.findUnique({
    where: { nameKey },
  });

  if (existingCategory) {
    throw new Error("Therapeutic category already exists");
  }

  // 3. Check duplicate slug
  const existingSlug = await prisma.therapeuticCategory.findUnique({
    where: { slug },
  });

  if (existingSlug) {
    throw new Error("Category slug already exists");
  }

  // 4. Validate parent category
  if (payload.parentId) {
    const parentCategory = await prisma.therapeuticCategory.findUnique({
      where: { id: payload.parentId },
      select: {
        id: true,
        parentId: true,
        isActive: true,
      },
    });

    if (!parentCategory) {
      throw new Error("Parent category not found");
    }

    if (!parentCategory.isActive) {
      throw new Error("Cannot create child under inactive category");
    }

    // Maximum hierarchy: Parent -> Child
    if (parentCategory.parentId !== null) {
      throw new Error("Maximum category depth is 2 levels");
    }
  }

  // 5. Create category
  const result = await prisma.therapeuticCategory.create({
    data: {
      name,
      nameKey,
      slug,
      description: payload.description ?? null,
      icon: payload.icon ?? null,
      parentId: payload.parentId ?? null,
    },
  });

  return result;
};

export const therapeuticCategoryService = {
  createTherapeuticCategoryIntoDB,
};
