import { prisma } from "../../lib/prisma";

const dosageFormsData = [
  {
    name: "Tablet",
    slug: "tablet",
    description: "Solid oral dosage form containing medicinal substances.",
  },
  {
    name: "Capsule",
    slug: "capsule",
    description:
      "Gelatin or vegetarian shell enclosing solid or liquid medicine.",
  },
  {
    name: "Syrup",
    slug: "syrup",
    description: "Concentrated aqueous sugar solution containing medication.",
  },
  {
    name: "Suspension",
    slug: "suspension",
    description: "Liquid mixture in which fine solid particles are dispersed.",
  },
  {
    name: "Drops",
    slug: "drops",
    description:
      "Liquid medication administered in small drops for eyes, ears, or nose.",
  },
  {
    name: "Ointment / Cream",
    slug: "ointment-cream",
    description: "Semisolid topical preparations applied directly to the skin.",
  },
  {
    name: "Sachet",
    slug: "sachet",
    description: "Single-dose sealed packet containing powder or granules.",
  },
  {
    name: "Inhaler",
    slug: "inhaler",
    description: "Device delivering medication directly into the lungs.",
  },
];

async function main() {
  console.log("🌱 Seeding MediMart database...");

  for (const form of dosageFormsData) {
    await prisma.dosageForm.upsert({
      where: { slug: form.slug },
      update: {
        name: form.name,
        description: form.description,
        isActive: true,
        deletedAt: null,
      },
      create: form,
    });
  }

  console.log(`✅ Seeded ${dosageFormsData.length} DosageForms successfully.`);
}

main()
  .catch((error) => {
    console.error("❌ Seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
