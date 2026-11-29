import type { ChecklistTemplate } from './types';

export const essentialsTemplate: ChecklistTemplate = Object.freeze({
  key: 'essentials',
  titleKey: 'tools:guide.templates.essentials',
  items: Object.freeze([
    Object.freeze({ id: 'ess-id-docs', labelKey: 'tools:guide.items.ess.idDocs' }),
    Object.freeze({ id: 'ess-marriage-contract', labelKey: 'tools:guide.items.ess.contract' }),
    Object.freeze({ id: 'ess-housing-plan', labelKey: 'tools:guide.items.ess.housingPlan' }),
    Object.freeze({ id: 'ess-budget-agreement', labelKey: 'tools:guide.items.ess.budgetAgreement' }),
    Object.freeze({ id: 'ess-transport', labelKey: 'tools:guide.items.ess.transport' }),
    Object.freeze({ id: 'ess-emergency-fund', labelKey: 'tools:guide.items.ess.emergencyFund' }),
  ]),
});
