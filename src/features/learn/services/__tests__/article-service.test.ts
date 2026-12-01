import { createMockContentRepository } from '@/repositories/mock/content';
import { createMockLearnEngagementRepository } from '@/repositories/mock/learn-engagement';
import { seedArticles } from '../../../../../mocks/seed/learn-content';
import { approvedVideoUrl, readArticle, saveArticle, unsaveArticle } from '../article-service';

function setup() {
  return {
    content: createMockContentRepository(undefined, seedArticles),
    engagement: createMockLearnEngagementRepository(),
  };
}

describe('article service (content is read-only)', () => {
  it('reads a seeded article with its approval fields', async () => {
    const deps = setup();
    const result = await readArticle(deps, 'shared-budget-basics');
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.reviewerName).toBeTruthy();
    expect(result.value.reviewedAt).toBeTruthy();
    expect(result.value.dataOrigin).toBe('demo');
    expect('create' in deps.content).toBe(false);
  });

  it('returns ARTICLE_NOT_FOUND for an unknown slug', async () => {
    const deps = setup();
    const result = await readArticle(deps, 'nope');
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error.meta.code).toBe('ARTICLE_NOT_FOUND');
  });

  it('surfaces only allowlisted video URLs', async () => {
    const deps = setup();
    const withVideo = await readArticle(deps, 'respectful-disagreements');
    if (!withVideo.ok) throw new Error('setup failed');
    expect(approvedVideoUrl(withVideo.value)).toBe(
      'https://www.youtube.com/watch?v=demo-placeholder',
    );
    const withoutVideo = await readArticle(deps, 'shared-budget-basics');
    if (!withoutVideo.ok) throw new Error('setup failed');
    expect(approvedVideoUrl(withoutVideo.value)).toBeNull();
    expect(
      approvedVideoUrl({ ...withVideo.value, videoUrl: 'https://www.youtube.com.evil.com/x' }),
    ).toBeNull();
    expect(approvedVideoUrl({ ...withVideo.value, videoUrl: 'javascript:alert(1)' })).toBeNull();
  });

  it('requires a session and an existing article before saving', async () => {
    const deps = setup();
    const anonymous = await saveArticle(deps, '', 'shared-budget-basics');
    expect(anonymous.ok).toBe(false);
    if (!anonymous.ok) expect(anonymous.error.kind).toBe('Auth');
    const missing = await saveArticle(deps, 'u1', 'nope');
    expect(missing.ok).toBe(false);
    const listed = await deps.engagement.listSaved('u1');
    if (listed.ok) expect(listed.value.length).toBe(0);
  });

  it('saves once, isolates per owner, and unsaves', async () => {
    const deps = setup();
    await saveArticle(deps, 'u1', 'shared-budget-basics');
    await saveArticle(deps, 'u1', 'shared-budget-basics');
    await saveArticle(deps, 'u2', 'home-setup-priorities');
    const mine = await deps.engagement.listSaved('u1');
    expect(mine.ok).toBe(true);
    if (mine.ok) {
      expect(mine.value.length).toBe(1);
      expect(mine.value.every((entry) => entry.userId === 'u1')).toBe(true);
    }
    const removed = await unsaveArticle(deps, 'u1', 'shared-budget-basics');
    expect(removed.ok).toBe(true);
    const after = await deps.engagement.listSaved('u1');
    if (after.ok) expect(after.value.length).toBe(0);
    const other = await deps.engagement.listSaved('u2');
    if (other.ok) expect(other.value.length).toBe(1);
  });
});
