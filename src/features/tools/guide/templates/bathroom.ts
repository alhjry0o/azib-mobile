import type { ChecklistTemplate } from './types';

export const bathroomTemplate: ChecklistTemplate = Object.freeze({
  key: 'bathroom',
  titleKey: 'tools:guide.templates.bathroom',
  items: Object.freeze([
    Object.freeze({ id: 'bath-towels', labelKey: 'tools:guide.items.bath.towels' }),
    Object.freeze({ id: 'bath-mirror', labelKey: 'tools:guide.items.bath.mirror' }),
    Object.freeze({ id: 'bath-shelf', labelKey: 'tools:guide.items.bath.shelf' }),
    Object.freeze({ id: 'bath-bucket', labelKey: 'tools:guide.items.bath.bucket' }),
    Object.freeze({ id: 'bath-brush', labelKey: 'tools:guide.items.bath.brush' }),
    Object.freeze({ id: 'bath-mat', labelKey: 'tools:guide.items.bath.mat' }),
  ]),
});
