import { prisma } from "../../lib/prisma";
import makeSlug from "../../utils/makeSlug";
import normalizeName from "../../utils/normalizeName";
import { ICreateGeneric, IGenericQuery, IUpdateGeneric } from "./generic.interface";

const createGenericIntoDB = async (payload: ICreateGeneric) => {
  const slug = payload.slug ? makeSlug(payload.slug) : makeSlug(payload.name);
  const nameKey = payload.nameKey
    ? normalizeName(payload.nameKey)
    : normalizeName(payload.name);

  // Check if an existing generic already uses the same nameKey or slug
  const existingGeneric = await prisma.generic.findFirst({
    where: {
      OR: [{ nameKey }, { slug }],
    },
  });

  if (existingGeneric) {
    throw new Error("Generic with the same nameKey or slug already exists");
  }

  const result = await prisma.generic.create({
    data: {
      name: payload.name,
      nameKey,
      slug,
      description: payload.description ?? null,
      isActive: payload.isActive ?? true,
    },
  });

  return result;
};

const getAllGenericsIntoDB = async (query: IGenericQuery) => {
  const { search, isActive, includeDeleted } = query;

  const result = await prisma.generic.findMany({
    where: {
      ...(!includeDeleted && { deletedAt: null }),
      ...(typeof isActive === "boolean" && { isActive }),
      ...(search && {
        OR: [
          { name: { contains: search, mode: "insensitive" } },
          { nameKey: { contains: search, mode: "insensitive" } },
          { slug: { contains: search, mode: "insensitive" } },
        ],
      }),
    },
    orderBy: {
      name: "asc",
    },
  });

  return result;
};

const getSingleGenericIntoDB = async (id: string) => {
  const result = await prisma.generic.findFirst({
    where: {
      id,
      deletedAt: null,
    },
  });

  if (!result) {
    throw new Error("Generic not found");
  }

  return result;
};

const updateGenericIntoDB = async (id: string, payload: IUpdateGeneric) => {
  // Check if generic exists
  const existingGeneric = await prisma.generic.findFirst({
    where: {
      id,
      deletedAt: null,
    },
  });

  if (!existingGeneric) {
    throw new Error("Generic not found");
  }

  // Compute next unique fields
  const nextSlug = payload.slug
    ? makeSlug(payload.slug)
    : payload.name
      ? makeSlug(payload.name)
      : existingGeneric.slug;
  const nextNameKey = payload.nameKey
    ? normalizeName(payload.nameKey)
    : payload.name
      ? normalizeName(payload.name)
      : existingGeneric.nameKey;

  // Check uniqueness against other generics
  const duplicate = await prisma.generic.findFirst({
    where: {
      id: { not: id },
      OR: [{ nameKey: nextNameKey }, { slug: nextSlug }],
    },
  });

  if (duplicate) {
    throw new Error("Another generic already uses this nameKey or slug");
  }

  const result = await prisma.generic.update({
    where: { id },
    data: {
      ...(payload.name !== undefined && { name: payload.name }),
      ...(payload.name !== undefined || payload.nameKey !== undefined
        ? { nameKey: nextNameKey }
        : {}),
      ...(payload.name !== undefined || payload.slug !== undefined
        ? { slug: nextSlug }
        : {}),
      ...(payload.description !== undefined && {
        description: payload.description,
      }),
      ...(payload.isActive !== undefined && { isActive: payload.isActive }),
    },
  });

  return result;
};

const deleteGenericIntoDB = async (id: string) => {
  const existingGeneric = await prisma.generic.findFirst({
    where: {
      id,
      deletedAt: null,
    },
  });

  if (!existingGeneric) {
    throw new Error("Generic not found");
  }

  // Perform soft delete
  const result = await prisma.generic.update({
    where: { id },
    data: {
      deletedAt: new Date(),
      isActive: false,
    },
  });

  return result;
};

export const genericService = {
  createGenericIntoDB,
  getAllGenericsIntoDB,
  getSingleGenericIntoDB,
  updateGenericIntoDB,
  deleteGenericIntoDB,
};
