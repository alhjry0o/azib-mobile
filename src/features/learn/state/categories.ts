export const LEARN_CATEGORIES = [
  'marital_responsibility',
  'budget_management',
  'disputes',
  'rights',
  'financial_planning',
  'home_setup',
  'tips',
] as const;
export type LearnCategory = (typeof LEARN_CATEGORIES)[number];

export function isLearnCategory(value: string): value is LearnCategory {
  return (LEARN_CATEGORIES as readonly string[]).includes(value);
}

export function learnCategoryLabelKey(category: string): string {
  return isLearnCategory(category)
    ? `learn:categories.${category}`
    : 'learn:categories.tips';
}
