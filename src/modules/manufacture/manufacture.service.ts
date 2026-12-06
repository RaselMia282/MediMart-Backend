import {
  ICreateManufacturer,
  IUpdateManufacturer,
} from "./manufacture.interface";

import normalizeName from "../../utils/normalizeName";
import makeSlug from "../../utils/makeSlug";
import { prisma } from "../../lib/prisma";

const createManufacturerIntoDB = async (payload: ICreateManufacturer) => {
  // Generate nameKey and slug
  const nameKey = normalizeName(payload.name);
  const slug = makeSlug(payload.name);

  // Check valid slug
  if (!slug) {
    throw new Error("Invalid manufacturer name");
  }

  // Check duplicate name
  const existingManufacturer = await prisma.manufacturer.findUnique({
    where: {
      nameKey,
    },
  });

  if (existingManufacturer) {
    throw new Error("Manufacturer already exists");
  }

  // Check duplicate slug
  const existingSlug = await prisma.manufacturer.findUnique({
    where: {
      slug,
    },
  });

  if (existingSlug) {
    throw new Error("Manufacturer slug already exists");
  }

  // Create manufacturer
  const result = await prisma.manufacturer.create({
    data: {
      name: payload.name.trim(),
      nameKey,
      slug,
      description: payload.description,
      logo: payload.logo,
      website: payload.website,
      country: payload.country,
    },
  });

  return result;
};

const getAllManufacturersIntoDB = async (filters: {
  search?: string;
  country?: string;
  isActive?: boolean;
  includeDeleted?: boolean;
}) => {
  const { search, country, isActive, includeDeleted } = filters;

  const result = await prisma.manufacturer.findMany({
    where: {
      // By default, exclude deleted manufacturers
      ...(includeDeleted ? {} : { deletedAt: null }),

      // Filter by active status
      ...(isActive !== undefined && { isActive }),

      // Filter by country
      ...(country && {
        country: {
          contains: country,
          mode: "insensitive",
        },
      }),

      // Search by manufacturer name
      ...(search && {
        OR: [
          {
            name: {
              contains: search,
              mode: "insensitive",
            },
          },
          {
            nameKey: {
              contains: normalizeName(search),
            },
          },
          {
            slug: {
              contains: search.toLowerCase().trim(),
            },
          },
        ],
      }),
    },

    orderBy: {
      name: "asc",
    },
  });

  return result;
};

const getSingleManufacturerIntoDB = async (id: string) => {
  const result = await prisma.manufacturer.findFirst({
    where: {
      id,
      deletedAt: null,
    },
  });

  if (!result) {
    throw new Error("Manufacturer not found");
  }

  return result;
};

const updateManufacturerIntoDB = async (
  id: string,
  payload: IUpdateManufacturer,
) => {
  const existingManufacturer = await prisma.manufacturer.findFirst({
    where: {
      id,
      deletedAt: null,
    },
  });

  if (!existingManufacturer) {
    throw new Error("Manufacturer not found");
  }

  let nameKey = existingManufacturer.nameKey;
  let slug = existingManufacturer.slug;

  if (payload.name) {
    nameKey = normalizeName(payload.name);
    slug = makeSlug(payload.name);

    if (!slug) {
      throw new Error("Invalid manufacturer name");
    }

    const duplicateManufacturer = await prisma.manufacturer.findFirst({
      where: {
        nameKey,
        NOT: { id },
        deletedAt: null,
      },
    });

    if (duplicateManufacturer) {
      throw new Error("Manufacturer already exists");
    }

    const duplicateSlug = await prisma.manufacturer.findFirst({
      where: {
        slug,
        NOT: { id },
        deletedAt: null,
      },
    });

    if (duplicateSlug) {
      throw new Error("Manufacturer slug already exists");
    }
  }

  const result = await prisma.manufacturer.update({
    where: { id },
    data: {
      ...payload,
      ...(payload.name && {
        name: payload.name.trim(),
        nameKey,
        slug,
      }),
    },
  });

  return result;
};

const deleteManufacturerIntoDB = async (id: string) => {
  const existingManufacturer = await prisma.manufacturer.findFirst({
    where: {
      id,
      deletedAt: null,
    },
  });

  if (!existingManufacturer) {
    throw new Error("Manufacturer not found");
  }

  const result = await prisma.manufacturer.update({
    where: {
      id,
    },
    data: {
      deletedAt: new Date(),
    },
  });

  return result;
};
export const manufacturerService = {
  createManufacturerIntoDB,
  getAllManufacturersIntoDB,
  getSingleManufacturerIntoDB,
  updateManufacturerIntoDB,
  deleteManufacturerIntoDB,
};
