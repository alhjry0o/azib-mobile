// Charter clauses are i18n keys only. The charter never scores or ranks families.
export const MARRIAGE_FACILITATION_KEY = 'marriage_facilitation';

export const CHARTER_CLAUSES = [
  'no_excessive_mahr',
  'lighten_requirements',
  'respect_circumstances',
  'affordable_ceremony',
] as const;
export type CharterClause = (typeof CHARTER_CLAUSES)[number];

export function clauseLabelKey(clause: string): string {
  return `learn:charter.clauses.${clause}`;
}

export function isCharterClause(value: string): value is CharterClause {
  return (CHARTER_CLAUSES as readonly string[]).includes(value);
}

export function allClauseKeys(): readonly string[] {
  return CHARTER_CLAUSES.map((clause) => clauseLabelKey(clause));
}
