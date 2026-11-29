import type { ChecklistTemplate } from './types';

export const kitchenTemplate: ChecklistTemplate = Object.freeze({
  key: 'kitchen',
  titleKey: 'tools:guide.templates.kitchen',
  items: Object.freeze([
    Object.freeze({ id: 'kit-pots', labelKey: 'tools:guide.items.kit.pots' }),
    Object.freeze({ id: 'kit-plates', labelKey: 'tools:guide.items.kit.plates' }),
    Object.freeze({ id: 'kit-cutlery', labelKey: 'tools:guide.items.kit.cutlery' }),
    Object.freeze({ id: 'kit-glasses', labelKey: 'tools:guide.items.kit.glasses' }),
    Object.freeze({ id: 'kit-storage', labelKey: 'tools:guide.items.kit.storage' }),
    Object.freeze({ id: 'kit-bin', labelKey: 'tools:guide.items.kit.bin' }),
  ]),
});
