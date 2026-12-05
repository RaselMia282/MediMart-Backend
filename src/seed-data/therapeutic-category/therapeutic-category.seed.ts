import { prisma } from "../../lib/prisma";



const therapeuticCategories = [
  {
    name: "Pain Relief & Fever",
    nameKey: "pain relief & fever",
    slug: "pain-relief-fever",
    description: "Medicines for pain relief and fever management.",
    icon: "pill",
  },
  {
    name: "Cold & Flu",
    nameKey: "cold & flu",
    slug: "cold-flu",
    description: "Medicines for common cold, cough and flu symptoms.",
    icon: "thermometer",
  },
  {
    name: "Heart Care",
    nameKey: "heart care",
    slug: "heart-care",
    description: "Medicines related to cardiovascular health.",
    icon: "heart-pulse",
  },
  {
    name: "Diabetes Care",
    nameKey: "diabetes care",
    slug: "diabetes-care",
    description: "Medicines and products for diabetes management.",
    icon: "droplet",
  },
  {
    name: "Digestive Care",
    nameKey: "digestive care",
    slug: "digestive-care",
    description: "Medicines for digestive and gastrointestinal health.",
    icon: "apple",
  },
  {
    name: "Skin Care",
    nameKey: "skin care",
    slug: "skin-care",
    description: "Medicines and treatments for skin conditions.",
    icon: "hand",
  },
  {
    name: "Vitamins & Supplements",
    nameKey: "vitamins & supplements",
    slug: "vitamins-supplements",
    description: "Vitamins and supplements for nutritional support.",
    icon: "pill",
  },
  {
    name: "Women's Health",
    nameKey: "women's health",
    slug: "womens-health",
    description: "Medicines and products for women's health.",
    icon: "heart",
  },
];

const seedTherapeuticCategories = async () => {
  console.log("🌱 Therapeutic category seeding started...");

  for (const category of therapeuticCategories) {
    await prisma.therapeuticCategory.upsert({
      where: {
        slug: category.slug,
      },
      update: {
        name: category.name,
        nameKey: category.nameKey,
        description: category.description,
        icon: category.icon,
        isActive: true,
      },
      create: {
        ...category,
        isActive: true,
        parentId: null,
      },
    });

    console.log(`✅ ${category.name} seeded`);
  }

  console.log("🎉 All therapeutic categories seeded successfully!");
};

// Execute seed
seedTherapeuticCategories()
  .catch((error) => {
    console.error("❌ Therapeutic category seeding failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
