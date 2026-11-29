// Template CONTENT as data: i18n keys only. No Arabic strings, no prices.
// `.ts` modules (not JSON) because `resolveJsonModule` is not declared.
export interface ChecklistTemplateItem {
  readonly id: string;
  readonly labelKey: string;
}

export interface ChecklistTemplate {
  readonly key: string;
  readonly titleKey: string;
  readonly items: readonly ChecklistTemplateItem[];
}
