import type { VolunteerTask } from '@/repositories/contracts/volunteer-task';
import {
  VOLUNTEER_SKILL_KEYS,
  readTaskRatingForStaff,
  skillLabelKey,
  toVolunteerTaskPartyView,
} from '../index';

const task: VolunteerTask = {
  id: 't1',
  volunteerId: 'volunteer-1',
  kind: 'donation_delivery',
  governorateId: 'sanaa',
  titleKey: 'marketplace:volunteers.tasks.delivery',
  status: 'reviewed',
  report: 'Delivered the donated items to the family and confirmed receipt.',
  timelinessScore: 4,
  completionScore: 5,
  ratingNote: 'On time and complete',
  ratedBy: 'dev-admin',
  reviewedAt: '2026-06-02T00:00:00.000Z',
  createdAt: '2026-06-01T00:00:00.000Z',
  updatedAt: '2026-06-02T00:00:00.000Z',
  dataOrigin: 'demo',
};

describe('party projection hides the staff rating at the boundary', () => {
  it('never carries scores, note or rater', () => {
    const view = toVolunteerTaskPartyView(task);
    const serialized = JSON.stringify(view);
    expect(serialized).not.toContain('On time and complete');
    expect(serialized).not.toContain('dev-admin');
    expect(Object.keys(view)).not.toContain('timelinessScore');
    expect(Object.keys(view)).not.toContain('completionScore');
    expect(Object.keys(view)).not.toContain('ratingNote');
    expect(Object.keys(view)).not.toContain('ratedBy');
    expect(view.report).toBeTruthy();
    expect(view.reviewedAt).toBe('2026-06-02T00:00:00.000Z');
  });

  it('keeps the staff read deny-by-default', () => {
    expect(readTaskRatingForStaff(task, 'volunteer').ok).toBe(false);
    const staff = readTaskRatingForStaff(task, 'admin');
    expect(staff.ok).toBe(true);
    if (staff.ok) expect(staff.value?.timeliness).toBe(4);
  });
});

describe('skill label mapping never renders a raw key', () => {
  it('maps the legacy P03 seed prefix into the marketplace namespace', () => {
    expect(skillLabelKey('volunteer.skills.translation')).toBe(
      'marketplace:volunteers.skills.translation',
    );
    expect(skillLabelKey('volunteer.skills.teaching')).toBe(
      'marketplace:volunteers.skills.teaching',
    );
  });

  it('keeps known marketplace keys and falls back for anything else', () => {
    for (const key of VOLUNTEER_SKILL_KEYS) {
      expect(skillLabelKey(key)).toBe(key);
    }
    expect(skillLabelKey('volunteer.skills.unknown')).toBe('marketplace:volunteers.skills.other');
    expect(skillLabelKey('')).toBe('marketplace:volunteers.skills.other');
    expect(skillLabelKey('free text')).toBe('marketplace:volunteers.skills.other');
  });
});
