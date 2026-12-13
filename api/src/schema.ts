import { sql } from 'drizzle-orm';
import {
  date,
  integer,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core';

export const workModel = pgEnum('work_model', ['onsite', 'hybrid', 'remote']);
export const experienceLevel = pgEnum('experience_level', [
  'entry',
  'mid',
  'senior',
]);

export const jobs = pgTable('jobs', {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  userId: uuid('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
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

export const users = pgTable(
  'users',
  {
    id: uuid('id')
      .primaryKey()
      .default(sql`uuidv7()`),
    email: text('email').notNull(),
    passwordHash: text('password_hash').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    uniqueIndex('users_email_lower_idx').on(sql`lower(${table.email})`),
  ],
);
