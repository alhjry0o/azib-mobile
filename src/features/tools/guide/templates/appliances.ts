import type { ChecklistTemplate } from './types';

export const appliancesTemplate: ChecklistTemplate = Object.freeze({
  key: 'appliances',
  titleKey: 'tools:guide.templates.appliances',
  items: Object.freeze([
    Object.freeze({ id: 'app-fridge', labelKey: 'tools:guide.items.app.fridge' }),
    Object.freeze({ id: 'app-stove', labelKey: 'tools:guide.items.app.stove' }),
    Object.freeze({ id: 'app-washer', labelKey: 'tools:guide.items.app.washer' }),
    Object.freeze({ id: 'app-water-heater', labelKey: 'tools:guide.items.app.waterHeater' }),
    Object.freeze({ id: 'app-fan', labelKey: 'tools:guide.items.app.fan' }),
    Object.freeze({ id: 'app-blender', labelKey: 'tools:guide.items.app.blender' }),
  ]),
});
