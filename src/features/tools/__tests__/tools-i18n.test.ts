import arTools from '@/locales/ar/tools.json';
import enTools from '@/locales/en/tools.json';
import { PLAN_CATEGORIES, planCategoryLabelKey } from '../budget/state/categories';
import { ITEM_STATE_ORDER, itemStateLabelKey } from '../guide/state/item-state';
import { CHECKLIST_TEMPLATES } from '../guide/templates';

function hasKey(bundle: unknown, key: string): boolean {
  const path = key.startsWith('tools:') ? key.slice('tools:'.length) : key;
  let cursor: unknown = bundle;
  for (const segment of path.split('.')) {
    if (typeof cursor !== 'object' || cursor === null) return false;
    const record = cursor as Record<string, unknown>;
    if (!(segment in record)) return false;
    cursor = record[segment];
  }
  return typeof cursor === 'string' && cursor.length > 0;
}

const templateKeys: string[] = [];
for (const template of CHECKLIST_TEMPLATES) {
  templateKeys.push(template.titleKey);
  for (const item of template.items) templateKeys.push(item.labelKey);
}

const screenKeys: readonly string[] = [
  'tools:hub.title',
  'tools:hub.subtitle',
  'tools:hub.calculator',
  'tools:hub.calculatorHint',
  'tools:hub.guide',
  'tools:hub.guideHint',
  'tools:hub.notConnected',
  'tools:hub.notConnectedDescription',
  'tools:estimate.banner',
  'tools:budget.money.preview',
  'tools:budget.plans.title',
  'tools:budget.plans.subtitle',
  'tools:budget.plans.create',
  'tools:budget.plans.nameLabel',
  'tools:budget.plans.namePlaceholder',
  'tools:budget.plans.nameRequired',
  'tools:budget.plans.open',
  'tools:budget.plans.delete',
  'tools:budget.plans.deleteConfirmTitle',
  'tools:budget.plans.deleteConfirmDescription',
  'tools:budget.plans.deleteConfirm',
  'tools:budget.plans.deleteFailed',
  'tools:budget.plans.empty',
  'tools:budget.plans.emptyDescription',
  'tools:budget.plans.errorTitle',
  'tools:budget.plans.errorDescription',
  'tools:budget.plans.total',
  'tools:budget.plans.saved',
  'tools:budget.plans.remaining',
  'tools:budget.plans.compare',
  'tools:budget.editor.title',
  'tools:budget.editor.subtitle',
  'tools:budget.editor.totals',
  'tools:budget.editor.lines',
  'tools:budget.editor.addLine',
  'tools:budget.editor.category',
  'tools:budget.editor.label',
  'tools:budget.editor.amount',
  'tools:budget.editor.remove',
  'tools:budget.editor.savedAmount',
  'tools:budget.editor.targetDate',
  'tools:budget.editor.clearDate',
  'tools:budget.editor.savings',
  'tools:budget.editor.months',
  'tools:budget.editor.monthly',
  'tools:budget.editor.reachesGoal',
  'tools:budget.editor.noTarget',
  'tools:budget.editor.scenario',
  'tools:budget.editor.scenarioHint',
  'tools:budget.editor.difference',
  'tools:budget.editor.resetScenario',
  'tools:budget.editor.empty',
  'tools:budget.editor.emptyDescription',
  'tools:budget.editor.labelRequired',
  'tools:budget.editor.amountRequired',
  'tools:budget.editor.saveFailed',
  'tools:budget.editor.notOwner',
  'tools:budget.editor.notOwnerDescription',
  'tools:budget.compare.title',
  'tools:budget.compare.subtitle',
  'tools:budget.compare.hint',
  'tools:budget.compare.needTwo',
  'tools:budget.compare.clear',
  'tools:budget.compare.spread',
  'tools:budget.compare.versusFirst',
  'tools:budget.compare.empty',
  'tools:budget.compare.emptyDescription',
  'tools:budget.export.title',
  'tools:budget.export.localNote',
  'tools:budget.export.json',
  'tools:budget.export.csv',
  'tools:budget.export.done',
  'tools:budget.export.failed',
  'tools:budget.export.pdfButton',
  'tools:budget.export.pdfDone',
  'tools:budget.export.pdfFailed',
  'tools:budget.export.pdfWebUnsupported',
  'tools:budget.export.pdfDeviceNote',
  'tools:budget.export.pdf.estimate',
  'tools:budget.export.pdf.generated',
  'tools:budget.export.pdf.empty',
  'tools:budget.export.pdf.colLabel',
  'tools:budget.export.pdf.colCategory',
  'tools:budget.export.pdf.colAmount',
  'tools:guide.home.title',
  'tools:guide.home.subtitle',
  'tools:guide.home.start',
  'tools:guide.home.progress',
  'tools:guide.home.itemsCount',
  'tools:guide.home.empty',
  'tools:guide.home.emptyDescription',
  'tools:guide.home.errorTitle',
  'tools:guide.home.errorDescription',
  'tools:guide.home.createFailed',
  'tools:guide.home.customLabel',
  'tools:guide.home.customRequired',
  'tools:guide.home.addCustom',
  'tools:guide.home.itemTools',
  'tools:guide.home.removeItem',
  'tools:guide.home.linkTitle',
  'tools:guide.home.linked',
  'tools:guide.home.unlink',
  'tools:guide.home.noLines',
  'tools:guide.home.searchSouk',
  'tools:guide.home.searchOffers',
];

const categoryKeys = PLAN_CATEGORIES.map((c) => planCategoryLabelKey(c));
const stateKeys = ITEM_STATE_ORDER.map((s) => itemStateLabelKey(s));
const allKeys = [...templateKeys, ...screenKeys, ...categoryKeys, ...stateKeys];

describe('tools i18n coverage (existence, not just format)', () => {
  it('resolves every template key in Arabic', () => {
    expect(templateKeys.filter((key) => !hasKey(arTools, key))).toEqual([]);
  });

  it('resolves every template key in English', () => {
    expect(templateKeys.filter((key) => !hasKey(enTools, key))).toEqual([]);
  });

  it('resolves every screen, category and state key in both languages', () => {
    expect(allKeys.length).toBeGreaterThan(100);
    expect(allKeys.filter((key) => !hasKey(arTools, key))).toEqual([]);
    expect(allKeys.filter((key) => !hasKey(enTools, key))).toEqual([]);
  });

  it('keeps the original stub keys intact', () => {
    expect(hasKey(arTools, 'tools:title')).toBe(true);
    expect(hasKey(arTools, 'tools:notConnectedYet')).toBe(true);
    expect(hasKey(enTools, 'tools:title')).toBe(true);
    expect(hasKey(enTools, 'tools:notConnectedYet')).toBe(true);
  });

  it('carries the currency unit in every money interpolation key', () => {
    const moneyKeys = [
      'tools:budget.plans.total',
      'tools:budget.plans.saved',
      'tools:budget.plans.remaining',
      'tools:budget.editor.monthly',
      'tools:budget.editor.difference',
      'tools:budget.compare.spread',
      'tools:budget.compare.versusFirst',
      'tools:budget.money.preview',
    ];
    for (const key of moneyKeys) {
      const path = key.slice('tools:'.length).split('.');
      let arCursor: unknown = arTools;
      let enCursor: unknown = enTools;
      for (const segment of path) {
        arCursor = (arCursor as Record<string, unknown>)[segment];
        enCursor = (enCursor as Record<string, unknown>)[segment];
      }
      expect(String(arCursor)).toContain('ريال');// i18n-allow-arabic
      expect(String(enCursor)).toContain('YER');
    }
  });

  it('states the PDF web limitation and the pending device verification', () => {
    expect(hasKey(arTools, 'tools:budget.export.pdfWebUnsupported')).toBe(true);
    expect(hasKey(enTools, 'tools:budget.export.pdfWebUnsupported')).toBe(true);
    expect(String((enTools.budget.export as unknown as Record<string, string>).pdfDeviceNote)).toContain(
      'Android',
    );
  });

  it('embeds no price-like numeric literal in any template label', () => {
    for (const key of templateKeys) {
      const path = key.slice('tools:'.length).split('.');
      let cursor: unknown = enTools;
      for (const segment of path) cursor = (cursor as Record<string, unknown>)[segment];
      expect(String(cursor)).not.toMatch(/\d{3,}/);
    }
  });
});
