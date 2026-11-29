// The 10 calculator categories (HRD P14 §4). Labels are i18n keys only.
export const PLAN_CATEGORIES = [
  'mahr',
  'housing',
  'furniture',
  'appliances',
  'clothing',
  'gold',
  'ceremony',
  'photography',
  'hospitality',
  'extra',
] as const;
export type PlanCategoryValue = (typeof PLAN_CATEGORIES)[number];

export function isPlanCategory(value: string): value is PlanCategoryValue {
  return (PLAN_CATEGORIES as readonly string[]).includes(value);
}

export function planCategoryLabelKey(category: string): string {
  return isPlanCategory(category)
    ? `tools:budget.categories.${category}`
    : 'tools:budget.categories.extra';
}
