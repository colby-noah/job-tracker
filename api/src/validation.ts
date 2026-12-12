import { z } from 'zod';

import { experienceLevel, workModel } from './schema.js';

export const newJobSchema = z
  .object({
    title: z.string().min(1),
    companyName: z.string().min(1),
    workModel: z.enum(workModel.enumValues),
    experienceLevel: z
      .enum(experienceLevel.enumValues)
      .nullable()
      .default(null),
    location: z.string().nullable().default(null),
    postingUrl: z.url().nullable().default(null),
    salaryMin: z.int().nonnegative().nullable().default(null),
    salaryMax: z.int().nonnegative().nullable().default(null),
    postedAt: z.iso.date().nullable().default(null),
    appliedAt: z.iso.date().nullable().default(null),
  })
  .refine(
    (job) =>
      job.salaryMin == null ||
      job.salaryMax == null ||
      job.salaryMin <= job.salaryMax,
    { error: 'salaryMax must be at least salaryMin', path: ['salaryMax'] },
  );

export const jobIdSchema = z.coerce.number().int().positive();

export const registerSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email()),
  password: z.string().min(8).max(128),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email()),
  password: z.string().min(1).max(128),
});

export function validationError(error: z.ZodError) {
  return {
    error: 'Invalid request',
    fieldErrors: z.flattenError(error).fieldErrors,
  };
}
