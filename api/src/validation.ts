import { z } from 'zod';

import { experienceLevel, workModel } from './schema.js';

export const newJobSchema = z
  .object({
    title: z.string().min(1),
    companyName: z.string().min(1),
    workModel: z.enum(workModel.enumValues),
    experienceLevel: z.enum(experienceLevel.enumValues).optional(),
    location: z.string().optional(),
    postingUrl: z.url().optional(),
    salaryMin: z.int().nonnegative().optional(),
    salaryMax: z.int().nonnegative().optional(),
    postedAt: z.iso.date().optional(),
    appliedAt: z.iso.date().optional(),
  })
  .refine(
    (job) =>
      job.salaryMin === undefined ||
      job.salaryMax === undefined ||
      job.salaryMin <= job.salaryMax,
    { error: 'salaryMax must be at least salaryMin', path: ['salaryMax'] },
  );

export const jobIdSchema = z.coerce.number().int().positive();
