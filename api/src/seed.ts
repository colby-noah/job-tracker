import { hash } from '@node-rs/argon2';
import { eq } from 'drizzle-orm';

import { db } from './db.js';
import { jobs, users } from './schema.js';

const seedJobs: Omit<typeof jobs.$inferInsert, 'userId'>[] = [
  {
    title: 'Science Team Member',
    companyName: 'Black Mesa',
    workModel: 'onsite',
    location: 'Black Mesa, NM',
    postedAt: '2003-02-24',
  },
  {
    title: 'Netrunner',
    companyName: 'Arasaka Corporation',
    workModel: 'hybrid',
    experienceLevel: 'senior',
    location: 'Night City',
    salaryMin: 320_000,
    salaryMax: 520_000,
    appliedAt: '2026-09-30',
  },
  {
    title: 'Spice Analyst',
    companyName: 'CHOAM',
    workModel: 'onsite',
    experienceLevel: 'entry',
    location: 'Arrakis',
    salaryMin: 120_000,
    salaryMax: 140_000,
    postedAt: '2026-12-07',
  },
  {
    title: 'Janitor',
    companyName: 'Galactic Empire',
    workModel: 'onsite',
    experienceLevel: 'entry',
    location: 'Death Star',
    salaryMin: 30_000,
    salaryMax: 42_000,
  },
  {
    title: 'Test Subject',
    companyName: 'Aperture Science',
    workModel: 'onsite',
    experienceLevel: 'entry',
  },
];

const demoEmail = 'demo@tracker.example';
const passwordHash = await hash('demo-password');

await db.transaction(async (tx) => {
  // Cascade will delete demo jobs
  await tx.delete(users).where(eq(users.email, demoEmail));

  const [demoUser] = await tx
    .insert(users)
    .values({
      email: demoEmail,
      passwordHash,
    })
    .returning({ id: users.id });
  await tx
    .insert(jobs)
    .values(seedJobs.map((job) => ({ ...job, userId: demoUser.id })));
});

await db.$client.end();
