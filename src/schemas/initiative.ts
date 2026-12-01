import { z } from 'zod';
import { DataOriginSchema, IdSchema, IsoDateSchema } from './common';

export const InitiativeCommitmentSchema = z.object({
  id: IdSchema,
  initiativeKey: z.string().min(1).max(60),
  userId: IdSchema,
  clauseKeys: z.array(z.string().min(1).max(200)).min(1).max(20),
  consentedAt: IsoDateSchema,
  withdrawnAt: IsoDateSchema.nullable(),
  nameDisplayConsent: z.boolean(),
  nameDisplayConsentedAt: IsoDateSchema.nullable(),
  nameDisplayWithdrawnAt: IsoDateSchema.nullable(),
  createdAt: IsoDateSchema,
  updatedAt: IsoDateSchema,
  dataOrigin: DataOriginSchema,
});

export const CreateInitiativeCommitmentInputSchema = z.object({
  initiativeKey: z.string().min(1).max(60),
  userId: IdSchema,
  clauseKeys: z.array(z.string().min(1).max(200)).min(1).max(20),
});

export const UpdateInitiativeCommitmentInputSchema = z.object({
  withdrawnAt: IsoDateSchema.nullable().optional(),
  nameDisplayConsent: z.boolean().optional(),
  nameDisplayConsentedAt: IsoDateSchema.nullable().optional(),
  nameDisplayWithdrawnAt: IsoDateSchema.nullable().optional(),
});
