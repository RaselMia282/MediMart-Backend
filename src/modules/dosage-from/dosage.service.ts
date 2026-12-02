import { prisma } from "../../lib/prisma";
import { ICreateDosage } from "./dosage.interface";

const createDosageFormIntoDB = async (payload: ICreateDosage) => {
  const { name, description } = payload;

  // Step 1: Normalize name
  const normalizedName = name.trim();

  // Step 2: Check duplicate name (case-insensitive)
  const isDosageExists = await prisma.dosageForm.findFirst({
    where: {
      name: {
        equals: normalizedName,
        mode: "insensitive",
      },
      deletedAt: null,
    },
  });

  if (isDosageExists) {
    throw new Error("Dosage form already exists");
  }

  // Step 3: Generate slug
  const slug = normalizedName.toLowerCase().replace(/\s+/g, "-");

  // Step 4: Check duplicate slug
  const isSlugExists = await prisma.dosageForm.findUnique({
    where: { slug },
  });

  if (isSlugExists) {
    throw new Error("Dosage form slug already exists");
  }

  // Step 5: Create dosage form
  const result = await prisma.dosageForm.create({
    data: {
      name: normalizedName,
      slug,
      description: description?.trim() || null,
    },
  });

  return result;
};

const getAllDosagesIntoDB = async () => {
  const result = await prisma.dosageForm.findMany({
    where: {
      deletedAt: null,
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  return result;
};
const getSingleDosageIntoDB = async (dosageId: string) => {
  const result = await prisma.dosageForm.findFirst({
    where: {
      id: dosageId,
      deletedAt: null,
    },
  });

  if (!result) {
    throw new Error("Dosage form not found");
  }

  return result;
};

export const dosageService = {
  createDosageFormIntoDB,
  getAllDosagesIntoDB,
  getSingleDosageIntoDB,
};
