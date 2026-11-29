import { z } from 'zod';
import { CurrencySchema, DataOriginSchema, IdSchema, IsoDateSchema } from './common';

export const PlanCategorySchema = z.enum([
  'mahr',
  'housing',
  'furniture',
  'appliances',
  'clothing',
  'gold',
  'ceremony',
  'photography',
  'hospitality',
  'extra',
]);

/** Whole YER only. `.max(MAX_SAFE_INTEGER)` rejects unsafe magnitudes. */
const AmountSchema = z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER);
const LinesSchema = z.array(
  z.object({
    id: IdSchema,
    category: PlanCategorySchema,
    labelKey: z.string().min(1).max(200).nullable().optional(),
    label: z.string().min(1).max(120).nullable().optional(),
    amount: AmountSchema,
  }),
);

export const BudgetLineSchema = z.object({
  id: IdSchema,
  category: PlanCategorySchema,
  labelKey: z.string().min(1).max(200).nullable().optional(),
  label: z.string().min(1).max(120).nullable().optional(),
  amount: AmountSchema,
});

export const BudgetPlanSchema = z.object({
  id: IdSchema,
  ownerId: IdSchema,
  name: z.string().min(1).max(120),
  lines: LinesSchema.max(60),
  savedAmount: AmountSchema,
  targetDate: IsoDateSchema.nullable(),
  currency: CurrencySchema,
  createdAt: IsoDateSchema,
  updatedAt: IsoDateSchema,
  dataOrigin: DataOriginSchema,
});

export const CreateBudgetPlanInputSchema = z.object({
  ownerId: IdSchema,
  name: z.string().min(1).max(120),
  lines: LinesSchema.max(60).optional(),
  savedAmount: AmountSchema.optional(),
  targetDate: IsoDateSchema.nullable().optional(),
});

export const UpdateBudgetPlanInputSchema = z.object({
  name: z.string().min(1).max(120).optional(),
  lines: LinesSchema.max(60).optional(),
  savedAmount: AmountSchema.optional(),
  targetDate: IsoDateSchema.nullable().optional(),
});
