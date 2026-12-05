import { prisma } from "../../lib/prisma";
import {
  ICreateTherapeuticCategory,
  IUpdateTherapeuticCategory,
} from "./therapeutic.interface";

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

const getAllTherapeuticCategoryIntoDB = async () => {
  const result = await prisma.therapeuticCategory.findMany({
    where: {
      deletedAt: null,
    },
    include: {
      parent: {
        where: { deletedAt: null },
      },
      children: {
        where: { deletedAt: null },
      },
    },
    orderBy: {
      createdAt: "asc",
    },
  });

  return result;
};

const getSingleTherapeuticCategoryIntoDB = async (id: string) => {
  const result = await prisma.therapeuticCategory.findFirst({
    where: {
      id,
      deletedAt: null,
    },
    include: {
      parent: {
        where: { deletedAt: null },
      },
      children: {
        where: { deletedAt: null },
      },
    },
  });

  if (!result) {
    throw new Error("Therapeutic category not found");
  }

  return result;
};

const makeKey = (text: string) =>
  text
    .toUpperCase()
    .trim()
    .replace(/[^A-Z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");

const updateTherapeuticCategoryIntoDB = async (
  id: string,
  payload: IUpdateTherapeuticCategory,
) => {
  // ১. ক্যাটাগরি আছে কি না চেক
  const existingCategory = await prisma.therapeuticCategory.findFirst({
    where: {
      id,
      deletedAt: null,
    },
  });

  if (!existingCategory) {
    throw new Error("Therapeutic category not found");
  }

  // ২. নিজেকেই নিজের প্যারেন্ট করা আটকাও
  if (payload.parentId && payload.parentId === id) {
    throw new Error("A category cannot be its own parent");
  }

  // ৩. নতুন parentId দিলে প্যারেন্ট ক্যাটাগরি আছে কি না চেক
  if (payload.parentId) {
    const parentCategory = await prisma.therapeuticCategory.findFirst({
      where: {
        id: payload.parentId,
        deletedAt: null,
      },
    });

    if (!parentCategory) {
      throw new Error("Parent therapeutic category not found");
    }
  }

  // ৪. name, nameKey বা slug ইউনিকনেস চেক (নিজে বাদে)
  const nextName = payload.name ?? existingCategory.name;
  const nextSlug = payload.slug
    ? makeSlug(payload.slug)
    : payload.name
      ? makeSlug(payload.name)
      : existingCategory.slug;
  const nextNameKey = payload.nameKey
    ? makeKey(payload.nameKey)
    : existingCategory.nameKey;

  const duplicate = await prisma.therapeuticCategory.findFirst({
    where: {
      id: { not: id },
      deletedAt: null,
      OR: [{ name: nextName }, { slug: nextSlug }, { nameKey: nextNameKey }],
    },
  });

  if (duplicate) {
    throw new Error(
      "Another therapeutic category already uses this name, nameKey, or slug",
    );
  }

  // ৫. আপডেট
  const result = await prisma.therapeuticCategory.update({
    where: { id },
    data: {
      ...(payload.name !== undefined && { name: payload.name }),
      ...(payload.nameKey !== undefined && { nameKey: nextNameKey }),
      ...(payload.slug !== undefined && { slug: nextSlug }),
      ...(payload.description !== undefined && {
        description: payload.description,
      }),
      ...(payload.icon !== undefined && { icon: payload.icon }),
      ...(payload.isActive !== undefined && { isActive: payload.isActive }),
      ...(payload.parentId !== undefined && { parentId: payload.parentId }),
    },
    include: {
      parent: {
        where: { deletedAt: null },
      },
      children: {
        where: { deletedAt: null },
      },
    },
  });

  return result;
};

const deleteTherapeuticCategoryIntoDB = async (id: string) => {
  // Check if category exists and is not already soft-deleted
  const existingCategory = await prisma.therapeuticCategory.findFirst({
    where: {
      id,
      deletedAt: null,
    },
  });

  if (!existingCategory) {
    throw new Error("Therapeutic category not found");
  }

  // Prevent deletion if active child categories exist
  const activeChildrenCount = await prisma.therapeuticCategory.count({
    where: {
      parentId: id,
      deletedAt: null,
    },
  });

  if (activeChildrenCount > 0) {
    throw new Error(
      "Cannot delete category while active sub-categories exist",
    );
  }

  // Perform soft delete
  const result = await prisma.therapeuticCategory.update({
    where: { id },
    data: {
      deletedAt: new Date(),
      isActive: false,
    },
  });

  return result;
};




export const therapeuticCategoryService = {
  createTherapeuticCategoryIntoDB,
  getAllTherapeuticCategoryIntoDB,
  getSingleTherapeuticCategoryIntoDB,
  updateTherapeuticCategoryIntoDB,
  deleteTherapeuticCategoryIntoDB,
};
