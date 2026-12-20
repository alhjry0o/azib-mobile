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

  // The protected contract asserts ABSOLUTE totals (3 and 5), so every test
  // must start from an EMPTY donor. A fresh throwaway account per test makes
  // that true by construction — no archive path, no read-filter coupling and
  // no grant touched. This is the harness pattern declared in P18b.0 §8.
  beforeEach(async () => {
  ctx = await makeContext();
  });
  afterEach(async () => {
  await ctx?.dispose();
  ctx = undefined;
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
