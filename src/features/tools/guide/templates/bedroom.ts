import type { ChecklistTemplate } from './types';

export const bedroomTemplate: ChecklistTemplate = Object.freeze({
  key: 'bedroom',
  titleKey: 'tools:guide.templates.bedroom',
  items: Object.freeze([
    Object.freeze({ id: 'bed-mattress', labelKey: 'tools:guide.items.bed.mattress' }),
    Object.freeze({ id: 'bed-sheets', labelKey: 'tools:guide.items.bed.sheets' }),
    Object.freeze({ id: 'bed-pillows', labelKey: 'tools:guide.items.bed.pillows' }),
    Object.freeze({ id: 'bed-blankets', labelKey: 'tools:guide.items.bed.blankets' }),
    Object.freeze({ id: 'bed-curtains', labelKey: 'tools:guide.items.bed.curtains' }),
    Object.freeze({ id: 'bed-lighting', labelKey: 'tools:guide.items.bed.lighting' }),
  ]),
});
