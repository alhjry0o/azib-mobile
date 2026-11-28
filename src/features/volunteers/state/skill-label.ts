// P03 seed uses `volunteer.skills.*`, but there is NO `volunteer` i18n
// namespace. Map known keys into the marketplace namespace so the board
// never renders a raw key. Deny-by-default to `other`.
export const VOLUNTEER_SKILL_KEYS = [
  'marketplace:volunteers.skills.translation',
  'marketplace:volunteers.skills.teaching',
  'marketplace:volunteers.skills.logistics',
  'marketplace:volunteers.skills.design',
  'marketplace:volunteers.skills.other',
] as const;
export type VolunteerSkillKey = (typeof VOLUNTEER_SKILL_KEYS)[number];

const LEGACY_PREFIX = 'volunteer.skills.';
const MARKETPLACE_PREFIX = 'marketplace:volunteers.skills.';
const FALLBACK: VolunteerSkillKey = 'marketplace:volunteers.skills.other';

export function skillLabelKey(skillKey: string): string {
  const trimmed = skillKey.trim();
  if (trimmed.length === 0) return FALLBACK;
  if (trimmed.startsWith(MARKETPLACE_PREFIX)) {
    const known = VOLUNTEER_SKILL_KEYS.find((key) => key === trimmed);
    return known ?? FALLBACK;
  }
  if (trimmed.startsWith(LEGACY_PREFIX)) {
    const candidate = `${MARKETPLACE_PREFIX}${trimmed.slice(LEGACY_PREFIX.length)}`;
    const known = VOLUNTEER_SKILL_KEYS.find((key) => key === candidate);
    return known ?? FALLBACK;
  }
  return FALLBACK;
}
