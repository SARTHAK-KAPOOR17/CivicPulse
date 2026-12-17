import bcrypt from 'bcrypt';
import { prisma } from '../shared/prisma.js';
import { logger } from '../shared/logger.js';

const departments = [
  { name: 'Public Works', categories: ['ROAD', 'DRAINAGE'], slaHours: 72 },
  { name: 'Sanitation', categories: ['GARBAGE', 'SANITATION'], slaHours: 24 },
  { name: 'Electricity', categories: ['ELECTRICITY', 'STREETLIGHT'], slaHours: 24 },
  { name: 'Water', categories: ['WATER'], slaHours: 48 },
  { name: 'Campus Facilities', categories: ['HOSTEL', 'WIFI', 'OTHER'], slaHours: 48 },
];

// Dev-only seed password. Change before any real deployment.
const passwordHash = await bcrypt.hash('Password123!', 10);
const upsertUser = (email, name, role, departmentId) =>
  prisma.user.upsert({
    where: { email },
    update: {},
    create: { email, name, role, departmentId, passwordHash },
  });

await upsertUser('admin@civicpulse.test', 'Admin', 'ADMIN');
for (const d of departments) {
  const dept = await prisma.department.upsert({
    where: { name: d.name },
    update: { categories: d.categories, slaHours: d.slaHours },
    create: d,
  });
  const slug = d.name.toLowerCase().replace(/\s+/g, '');
  for (const i of [1, 2]) {
    await upsertUser(`${slug}.officer${i}@civicpulse.test`, `${d.name} Officer ${i}`, 'OFFICER', dept.id);
  }
}
await upsertUser('citizen1@civicpulse.test', 'Citizen One', 'CITIZEN');
await upsertUser('citizen2@civicpulse.test', 'Citizen Two', 'CITIZEN');

logger.info('seed complete');
await prisma.$disconnect();
