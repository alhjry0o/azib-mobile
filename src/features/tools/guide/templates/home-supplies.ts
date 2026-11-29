import type { ChecklistTemplate } from './types';

export const homeSuppliesTemplate: ChecklistTemplate = Object.freeze({
  key: 'home-supplies',
  titleKey: 'tools:guide.templates.homeSupplies',
  items: Object.freeze([
    Object.freeze({ id: 'home-cleaning', labelKey: 'tools:guide.items.home.cleaning' }),
    Object.freeze({ id: 'home-laundry', labelKey: 'tools:guide.items.home.laundry' }),
    Object.freeze({ id: 'home-iron', labelKey: 'tools:guide.items.home.iron' }),
    Object.freeze({ id: 'home-tools', labelKey: 'tools:guide.items.home.tools' }),
    Object.freeze({ id: 'home-first-aid', labelKey: 'tools:guide.items.home.firstAid' }),
    Object.freeze({ id: 'home-extension', labelKey: 'tools:guide.items.home.extension' }),
  ]),
});
