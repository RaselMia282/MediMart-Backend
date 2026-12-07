import { prisma } from "../../lib/prisma";
import makeSlug from "../../utils/makeSlug";
import normalizeName from "../../utils/normalizeName";

const manufacturers = [
  // Bangladesh
  { name: "Square Pharmaceuticals PLC", country: "Bangladesh" },
  { name: "Incepta Pharmaceuticals Ltd.", country: "Bangladesh" },
  { name: "Beximco Pharmaceuticals PLC", country: "Bangladesh" },
  { name: "Healthcare Pharmaceuticals Ltd.", country: "Bangladesh" },
  { name: "Renata PLC", country: "Bangladesh" },
  { name: "Eskayef Pharmaceuticals Ltd.", country: "Bangladesh" },
  { name: "Aristopharma Ltd.", country: "Bangladesh" },
  { name: "Opsonin Pharma Ltd.", country: "Bangladesh" },
  { name: "Popular Pharmaceuticals PLC", country: "Bangladesh" },
  { name: "The ACME Laboratories Ltd.", country: "Bangladesh" },
  { name: "Advanced Chemical Industries PLC", country: "Bangladesh" },
  { name: "Drug International Ltd.", country: "Bangladesh" },
  { name: "Radiant Pharmaceuticals Ltd.", country: "Bangladesh" },
  { name: "The Ibn Sina Pharmaceutical Industry PLC", country: "Bangladesh" },
  { name: "Beacon Pharmaceuticals PLC", country: "Bangladesh" },
  { name: "General Pharmaceuticals Ltd.", country: "Bangladesh" },
  { name: "Ziska Pharmaceuticals Ltd.", country: "Bangladesh" },
  { name: "UniMed UniHealth Pharmaceuticals Ltd.", country: "Bangladesh" },
  { name: "Navana Pharmaceuticals PLC", country: "Bangladesh" },
  { name: "Orion Pharma Ltd.", country: "Bangladesh" },
  { name: "NIPRO JMI Pharma Ltd.", country: "Bangladesh" },
  { name: "Delta Pharma Ltd.", country: "Bangladesh" },
  { name: "Globe Pharmaceuticals Ltd.", country: "Bangladesh" },
  { name: "Biopharma Ltd.", country: "Bangladesh" },
  { name: "Techno Drugs Ltd.", country: "Bangladesh" },
  { name: "Nuvista Pharma Ltd.", country: "Bangladesh" },
  { name: "Synovia Pharma PLC", country: "Bangladesh" },
  { name: "Nevian Lifescience PLC", country: "Bangladesh" },
  { name: "Universal Pharmaceuticals Ltd.", country: "Bangladesh" },
  { name: "Essential Drugs Company Ltd.", country: "Bangladesh" },

  // International
  { name: "Novo Nordisk A/S", country: "Denmark" },
  { name: "F. Hoffmann-La Roche AG", country: "Switzerland" },
  { name: "Sun Pharmaceutical Industries Ltd.", country: "India" },
  { name: "Servier", country: "France" },
  { name: "Eli Lilly and Company", country: "United States" },
];

const seedManufacturers = async () => {
  for (const manufacturer of manufacturers) {
    const nameKey = normalizeName(manufacturer.name);
    const slug = makeSlug(manufacturer.name);

    await prisma.manufacturer.upsert({
      where: {
        nameKey,
      },
      update: {
        isActive: true,
        deletedAt: null,
      },
      create: {
        name: manufacturer.name,
        nameKey,
        slug,
        country: manufacturer.country,
        description: null,
        logo: null,
        website: null,
        isActive: true,
      },
    });
  }
};
// Run seed function directly when executed via CLI
seedManufacturers()
  .then(() => {
    console.log("Manufacturers seeded successfully!");
  })
  .catch((error) => {
    console.error("Error seeding manufacturers:", error);
    process.exit(1);
  });
export default seedManufacturers;
