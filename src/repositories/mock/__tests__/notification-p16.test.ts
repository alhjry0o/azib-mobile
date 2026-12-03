import { createMockNotificationRepository } from '../notification';

describe('MockNotificationRepository — P16 additive fields', () => {
  it('keeps the legacy create shape working and defaults extras to null', async () => {
    const repo = createMockNotificationRepository();
    const created = await repo.create({ userId: 'u1', titleKey: 't', bodyKey: 'b' });
    expect(created.ok).toBe(true);
    if (!created.ok) return;
    expect(created.value.read).toBe(false);
    expect(created.value.dataOrigin).toBe('demo');
    expect(created.value.type).toBeNull();
    expect(created.value.priority).toBeNull();
    expect(created.value.deepLink).toBeNull();
    expect(created.value.bodyParams).toBeNull();
  });

  it('persists the registered type, priority, category and destination', async () => {
    const repo = createMockNotificationRepository();
    const created = await repo.create({
      userId: 'u1',
      titleKey: 'common:notifications.types.approved.title',
      bodyKey: 'common:notifications.types.approved.body',
      type: 'application.approved',
      priority: 'high',
      category: 'assistance',
      deepLink: '/assistance/a1/decision',
      bodyParams: { reason: 'assistance:reasons.approval.needConfirmed' },
    });
    expect(created.ok).toBe(true);
    if (!created.ok) return;
    expect(created.value.priority).toBe('high');
    expect(created.value.deepLink).toBe('/assistance/a1/decision');
    const found = await repo.getById(created.value.id);
    if (found.ok && found.value) {
      expect(found.value.bodyParams?.reason).toBe('assistance:reasons.approval.needConfirmed');
    }
  });

  it('rejects unsafe body params and an unknown priority', async () => {
    const repo = createMockNotificationRepository();
    const unsafe = await repo.create({
      userId: 'u1',
      titleKey: 't',
      bodyKey: 'b',
      bodyParams: { note: 'free text with spaces' },
    });
    expect(unsafe.ok).toBe(false);
    if (!unsafe.ok) expect(unsafe.error.kind).toBe('Validation');
    const badPriority = await repo.create({
      userId: 'u1',
      titleKey: 't',
      bodyKey: 'b',
      priority: 'critical' as never,
    });
    expect(badPriority.ok).toBe(false);
  });

  it('markRead preserves the new fields', async () => {
    const repo = createMockNotificationRepository();
    const created = await repo.create({
      userId: 'u1',
      titleKey: 't',
      bodyKey: 'b',
      type: 'system.announcement',
      deepLink: '/learn',
    });
    if (!created.ok) throw new Error('setup failed');
    const read = await repo.markRead(created.value.id);
    expect(read.ok).toBe(true);
    if (read.ok) {
      expect(read.value.read).toBe(true);
      expect(read.value.deepLink).toBe('/learn');
      expect(read.value.type).toBe('system.announcement');
    }
  });
});
