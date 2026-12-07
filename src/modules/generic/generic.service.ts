import { prisma } from "../../lib/prisma";
import makeSlug from "../../utils/makeSlug";
import normalizeName from "../../utils/normalizeName";
import { ICreateGeneric } from "./generic.interface";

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

export const genericService = {
  createGenericIntoDB,
};
