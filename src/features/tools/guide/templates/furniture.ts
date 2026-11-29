import type { ChecklistTemplate } from './types';

export const furnitureTemplate: ChecklistTemplate = Object.freeze({
  key: 'furniture',
  titleKey: 'tools:guide.templates.furniture',
  items: Object.freeze([
    Object.freeze({ id: 'fur-bed', labelKey: 'tools:guide.items.fur.bed' }),
    Object.freeze({ id: 'fur-wardrobe', labelKey: 'tools:guide.items.fur.wardrobe' }),
    Object.freeze({ id: 'fur-sofa', labelKey: 'tools:guide.items.fur.sofa' }),
    Object.freeze({ id: 'fur-table', labelKey: 'tools:guide.items.fur.table' }),
    Object.freeze({ id: 'fur-chairs', labelKey: 'tools:guide.items.fur.chairs' }),
    Object.freeze({ id: 'fur-shelves', labelKey: 'tools:guide.items.fur.shelves' }),
  ]),
});
