import {
  CHECKLIST_TEMPLATES,
  CHECKLIST_TEMPLATE_KEYS,
  getChecklistTemplate,
  templateTitleKey,
} from '../../templates';

const KEY_RE = /^tools:guide\.(templates|items)\.[A-Za-z0-9.]+$/;

describe('checklist templates are translatable content, not prices', () => {
  it('ships exactly the seven preparation lists with unique keys', () => {
    expect(CHECKLIST_TEMPLATES.length).toBe(7);
    expect(CHECKLIST_TEMPLATE_KEYS).toEqual([
      'essentials',
      'furniture',
      'appliances',
      'kitchen',
      'bedroom',
      'bathroom',
      'home-supplies',
    ]);
    expect(new Set(CHECKLIST_TEMPLATE_KEYS).size).toBe(7);
  });

  it('uses i18n keys only and carries no amount field anywhere', () => {
    for (const template of CHECKLIST_TEMPLATES) {
      expect(template.titleKey).toMatch(KEY_RE);
      expect(template.items.length).toBeGreaterThan(0);
      const ids = new Set(template.items.map((entry) => entry.id));
      expect(ids.size).toBe(template.items.length);
      for (const entry of template.items) {
        expect(entry.labelKey).toMatch(KEY_RE);
        expect(Object.keys(entry).sort()).toEqual(['id', 'labelKey']);
      }
      const serialized = JSON.stringify(template);
      expect(serialized).not.toContain('amount');
      expect(serialized).not.toContain('price');
    }
  });

  it('looks up a template and falls back honestly for an unknown key', () => {
    expect(getChecklistTemplate('kitchen')?.titleKey).toBe('tools:guide.templates.kitchen');
    expect(getChecklistTemplate('nope')).toBeNull();
    expect(templateTitleKey('nope')).toBe('tools:guide.templates.essentials');
  });

  it('is frozen so callers cannot mutate shared content', () => {
    expect(Object.isFrozen(CHECKLIST_TEMPLATES)).toBe(true);
    const first = CHECKLIST_TEMPLATES[0];
    expect(first).toBeDefined();
    if (first) expect(Object.isFrozen(first.items)).toBe(true);
  });
});
