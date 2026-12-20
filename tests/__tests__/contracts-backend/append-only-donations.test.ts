// The PROTECTED append-only.contract.ts runs LITERALLY. No idempotencyKey is
// supplied, so create() uses the granted column INSERT (the RPC requires a key).
//
// CLEANUP IS AN ARCHIVE, NOT A DELETE: 0023 grants no DELETE on donations.
// donations_owner_read filters deleted_at, so archived rows leave the count.
import { appendOnlyRepositoryContract } from '@/repositories/__tests__/contracts/append-only.contract';
import type { CreateDonationInput, Donation } from '@/repositories/contracts/donation';
import { createSupabaseDonationRepository } from '@/repositories/supabase/donations';
import { makeContext, type ContractContext } from './harness';

describe('donations — literal AppendOnly contract on a real stack', () => {
  let ctx: ContractContext | undefined;

  beforeAll(async () => {
    ctx = await makeContext();
  });

  afterAll(async () => {
    await ctx?.dispose();
  });

  beforeEach(async () => {
    const { error } = await ctx!.client
      .from('donations')
      .update({ deleted_at: new Date().toISOString() })
      .eq('donor_id', ctx!.userId)
      .is('deleted_at', null);
    if (error) throw new Error(`DONATION_CLEANUP ${JSON.stringify(error)}`);
  });

  appendOnlyRepositoryContract<Donation, CreateDonationInput>({
    getRepo: () => createSupabaseDonationRepository(ctx!.client),
    get validCreate() {
      return { donorId: ctx!.userId, amount: 5000 };
    },
    get invalidCreate() {
      return { donorId: '', amount: -1 };
    },
    expectedDataOrigin: 'real',
  });
});
