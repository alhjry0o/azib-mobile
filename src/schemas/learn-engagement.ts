import { z } from 'zod';
import { DataOriginSchema, IdSchema, IsoDateSchema } from './common';

export const ArticleSaveSchema = z.object({
  id: IdSchema,
  userId: IdSchema,
  articleSlug: z.string().min(1).max(120),
  createdAt: IsoDateSchema,
  updatedAt: IsoDateSchema,
  dataOrigin: DataOriginSchema,
});

export const CreateArticleSaveInputSchema = z.object({
  userId: IdSchema,
  articleSlug: z.string().min(1).max(120),
});
