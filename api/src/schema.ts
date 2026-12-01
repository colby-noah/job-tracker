import { date, integer, pgEnum, pgTable, text } from 'drizzle-orm/pg-core';

export const workModel = pgEnum('work_model', ['onsite', 'hybrid', 'remote']);
export const experienceLevel = pgEnum('experience_level', [
  'entry',
  'mid',
  'senior',
]);

export const jobs = pgTable('jobs', {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  title: text().notNull(),
  companyName: text('company_name').notNull(),
  workModel: workModel('work_model').notNull(),
  experienceLevel: experienceLevel('experience_level'),
  location: text(),
  postingUrl: text('posting_url'),
  salaryMin: integer('salary_min'),
  salaryMax: integer('salary_max'),
  postedAt: date('posted_at'),
  appliedAt: date('applied_at'),
});
