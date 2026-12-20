// The PROTECTED crud.contract.ts runs LITERALLY against a real stack.
// It is imported, never edited. Cleanup is a hard DELETE because 0039 grants
// table-level DELETE on budget_plans (owner decision, P18b.3 أ §2.1).
import { crudRepositoryContract } from '@/repositories/__tests__/contracts/crud.contract';
import type {
  BudgetPlan,
  CreateBudgetPlanInput,
  UpdateBudgetPlanInput,
} from '@/repositories/contracts/budget-plan';
import { createSupabaseBudgetPlanRepository } from '@/repositories/supabase/budget-plans';
import { makeContext, type ContractContext } from './harness';

describe('budget_plans — literal CRUD contract on a real stack', () => {
  let ctx: ContractContext | undefined;

  beforeAll(async () => {
    ctx = await makeContext();
  });

  afterAll(async () => {
    await ctx?.dispose();
  });

  // The contract asserts exact totals, so every test starts from a clean owner.
  beforeEach(async () => {
    const { error } = await ctx!.client
      .from('budget_plans')
      .delete()
      .eq('owner_id', ctx!.userId);
    if (error) throw new Error('cleanup failed: budget_plans');
  });

  crudRepositoryContract<BudgetPlan, CreateBudgetPlanInput, UpdateBudgetPlanInput>({
    getRepo: () => createSupabaseBudgetPlanRepository(ctx!.client),
    get validCreate() {
      return { ownerId: ctx!.userId, name: 'Contract plan' };
    },
    get invalidCreate() {
      return { ownerId: '', name: '' };
    },
    get validUpdate() {
      return { name: 'Renamed contract plan' };
    },
    expectedDataOrigin: 'real',
  });
});
