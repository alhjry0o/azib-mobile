import { appliancesTemplate } from './appliances';
import { bathroomTemplate } from './bathroom';
import { bedroomTemplate } from './bedroom';
import { essentialsTemplate } from './essentials';
import { furnitureTemplate } from './furniture';
import { homeSuppliesTemplate } from './home-supplies';
import { kitchenTemplate } from './kitchen';
import type { ChecklistTemplate } from './types';

export type { ChecklistTemplate, ChecklistTemplateItem } from './types';

/** The 7 preparation lists (HRD P14 §4). Content is i18n keys, never prices. */
export const CHECKLIST_TEMPLATES: readonly ChecklistTemplate[] = Object.freeze([
  essentialsTemplate,
  furnitureTemplate,
  appliancesTemplate,
  kitchenTemplate,
  bedroomTemplate,
  bathroomTemplate,
  homeSuppliesTemplate,
] as const);

export const CHECKLIST_TEMPLATE_KEYS: readonly string[] = Object.freeze(
  CHECKLIST_TEMPLATES.map((template) => template.key),
);

export function getChecklistTemplate(key: string): ChecklistTemplate | null {
  return CHECKLIST_TEMPLATES.find((template) => template.key === key) ?? null;
}

export function templateTitleKey(key: string): string {
  return getChecklistTemplate(key)?.titleKey ?? 'tools:guide.templates.essentials';
}
