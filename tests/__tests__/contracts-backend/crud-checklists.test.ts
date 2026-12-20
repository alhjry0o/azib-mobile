// Same protected contract, second repository. Hard DELETE is granted (0039).
import { crudRepositoryContract } from '@/repositories/__tests__/contracts/crud.contract';
import type {
  Checklist,
  CreateChecklistInput,
  UpdateChecklistInput,
} from '@/repositories/contracts/checklist';
import { createSupabaseChecklistRepository } from '@/repositories/supabase/checklists';
import { makeContext, type ContractContext } from './harness';

describe('checklists — literal CRUD contract on a real stack', () => {
  let ctx: ContractContext | undefined;

  beforeAll(async () => {
    ctx = await makeContext();
  });

  afterAll(async () => {
    await ctx?.dispose();
  });

  beforeEach(async () => {
    const { error } = await ctx!.client
      .from('checklists')
      .delete()
      .eq('owner_id', ctx!.userId);
    if (error) throw new Error('cleanup failed: checklists');
  });

  crudRepositoryContract<Checklist, CreateChecklistInput, UpdateChecklistInput>({
    getRepo: () => createSupabaseChecklistRepository(ctx!.client),
    get validCreate() {
      return {
        ownerId: ctx!.userId,
        templateKey: 'essentials',
        titleKey: 'tools:guide.templates.essentials',
      };
    },
    get invalidCreate() {
      return { ownerId: '', templateKey: '', titleKey: '' };
    },
    get validUpdate() {
      return { titleKey: 'tools:guide.templates.kitchen' };
    },
    expectedDataOrigin: 'real',
  });
});
