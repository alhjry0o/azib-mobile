import { z } from 'zod';
import { DataOriginSchema, IdSchema, IsoDateSchema } from './common';

export const InAppNotificationPrioritySchema = z.enum(['low', 'normal', 'high', 'urgent']);

// Keys and opaque ids only — the same guard the event bus applies.
const SafeParamValueSchema = z.string().min(1).max(200).regex(/^[A-Za-z0-9_.:-]+$/);
const BodyParamsSchema = z.record(z.string().min(1).max(80), SafeParamValueSchema);

const optionalExtras = {
  type: z.string().min(1).max(120).nullable().optional(),
  priority: InAppNotificationPrioritySchema.nullable().optional(),
  category: z.string().min(1).max(60).nullable().optional(),
  deepLink: z.string().min(1).max(300).nullable().optional(),
  bodyParams: BodyParamsSchema.nullable().optional(),
};

export const InAppNotificationSchema = z.object({
  id: IdSchema,
  userId: IdSchema,
  titleKey: z.string().min(1).max(200),
  bodyKey: z.string().min(1).max(200),
  read: z.boolean(),
  createdAt: IsoDateSchema,
  updatedAt: IsoDateSchema,
  dataOrigin: DataOriginSchema,
  ...optionalExtras,
});

export const CreateInAppNotificationInputSchema = z.object({
  userId: IdSchema,
  titleKey: z.string().min(1).max(200),
  bodyKey: z.string().min(1).max(200),
  ...optionalExtras,
});
