import { z } from 'zod';
import { DataOriginSchema, IdSchema, IsoDateSchema } from './common';

export const ChecklistItemStateSchema = z.enum([
  'purchased',
  'available',
  'needed',
  'optional',
]);

const ItemsSchema = z.array(
  z.object({
    id: IdSchema,
    labelKey: z.string().min(1).max(200).nullable().optional(),
    label: z.string().min(1).max(120).nullable().optional(),
    state: ChecklistItemStateSchema,
    budgetLineId: IdSchema.nullable().optional(),
  }),
);

export const ChecklistItemSchema = z.object({
  id: IdSchema,
  labelKey: z.string().min(1).max(200).nullable().optional(),
  label: z.string().min(1).max(120).nullable().optional(),
  state: ChecklistItemStateSchema,
  budgetLineId: IdSchema.nullable().optional(),
});

export const ChecklistSchema = z.object({
  id: IdSchema,
  ownerId: IdSchema,
  templateKey: z.string().min(1).max(60),
  titleKey: z.string().min(1).max(200),
  items: ItemsSchema.max(120),
  createdAt: IsoDateSchema,
  updatedAt: IsoDateSchema,
  dataOrigin: DataOriginSchema,
});

export const CreateChecklistInputSchema = z.object({
  ownerId: IdSchema,
  templateKey: z.string().min(1).max(60),
  titleKey: z.string().min(1).max(200),
  items: ItemsSchema.max(120).optional(),
});

export const UpdateChecklistInputSchema = z.object({
  titleKey: z.string().min(1).max(200).optional(),
  items: ItemsSchema.max(120).optional(),
});
