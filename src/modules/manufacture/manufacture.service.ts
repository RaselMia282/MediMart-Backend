

import { ICreateManufacturer } from "./manufacture.interface";

import normalizeName from "../../utils/normalizeName";
import makeSlug from "../../utils/makeSlug";
import { prisma } from "../../lib/prisma";

const createManufacturerIntoDB = async (
  payload: ICreateManufacturer,
) => {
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

export const manufacturerService = {
  createManufacturerIntoDB,
};
