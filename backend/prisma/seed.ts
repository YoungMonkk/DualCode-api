import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const TERMS = [
  { term: 'Prameha', system: 'Ayurveda', description: 'Metabolic disorder correlated with Diabetes' },
  { term: 'Amlapitta', system: 'Ayurveda', description: 'Acidity, indigestion, gastric disturbance' },
  { term: 'Sandhivata', system: 'Ayurveda', description: 'Degenerative joint disorder, Osteoarthritis' },
  { term: 'Tamaka Shwasa', system: 'Ayurveda', description: 'Respiratory disorder, Asthma' },
  { term: 'Arsha', system: 'Ayurveda', description: 'Hemorrhoids or piles' }
];

const MAPPINGS: Array<{ namaste_term: string; icd_code: string }> = [
  { namaste_term: 'Prameha', icd_code: '5A11' },
  { namaste_term: 'Amlapitta', icd_code: 'DD11.0' },
  { namaste_term: 'Sandhivata', icd_code: 'FA01' },
  { namaste_term: 'Tamaka Shwasa', icd_code: 'CA23' },
  { namaste_term: 'Arsha', icd_code: 'DB61' }
];

async function main() {
  for (const t of TERMS) {
    await prisma.namasteTerm.upsert({
      where: { term: t.term },
      update: {},
      create: t
    });
  }

  // Create mappings by linking to inserted terms
  for (const m of MAPPINGS) {
    const term = await prisma.namasteTerm.findUnique({ where: { term: m.namaste_term } });
    if (!term) continue;
    const existing = await prisma.mapping.findFirst({ where: { namasteTermId: term.id } });
    if (existing) continue;
    await prisma.mapping.create({ data: { namasteTermId: term.id, icdCode: m.icd_code } });
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });


