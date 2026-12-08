import { AppError } from '@/core/errors';
import { ok } from '@/core/result';
import { createAuditSink, type AuditSink } from '../AuditSink';

function repository() {
  const appended: unknown[] = [];
  return {
    appended,
    getById: async () => ok(null),
    list: async () => ok({ items: [], total: 0, limit: 20, offset: 0 }),
    append: async (input: { actorId: string; action: string; target: string }) => {
      appended.push(input);
      return ok({ id: `entry-${appended.length}` });
    },
  };
}

describe('AuditSink', () => {
  it('exposes append only — no read, update or delete', () => {
    const sink: AuditSink = createAuditSink(repository());
    const keys = Object.keys(sink);
    expect(keys).toEqual(['append']);
    for (const forbidden of ['getById', 'list', 'update', 'delete', 'advance']) {
      expect(keys).not.toContain(forbidden);
    }
    expect(Object.isFrozen(sink)).toBe(true);
  });

  it('delegates the append and returns only an id', async () => {
    const repo = repository();
    const sink = createAuditSink(repo);
    const result = await sink.append({
      actorId: 'u1',
      action: 'application.submitted',
      target: 'application:a1',
      meta: { applicationId: 'a1' },
    });
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.value.id).toBe('entry-1');
    expect(repo.appended.length).toBe(1);
  });

  it('propagates a failure instead of pretending success', async () => {
    const sink = createAuditSink({
      append: async () => ({ ok: false as const, error: AppError.network() }),
    });
    const result = await sink.append({ actorId: 'u1', action: 'x', target: 'y' });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error.kind).toBe('Network');
  });
});
