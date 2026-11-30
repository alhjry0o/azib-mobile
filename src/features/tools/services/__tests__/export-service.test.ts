import {
  buildPlanCsv,
  buildPlanJson,
  exportBaseName,
  exportPlanCsv,
  exportPlanJson,
  type PlanExportPayload,
} from '../export-service';
import { saveAndShareTextFile } from '@/features/settings/export-file';

const mockSave = jest.fn(async (_fileName: string, _content: string, _options?: unknown) => ({
  ok: true as const,
  value: { uri: 'file://local.json', shared: true },
}));

jest.mock('@/features/settings/export-file', () => ({
  saveAndShareTextFile: (fileName: string, content: string, options?: unknown) =>
    mockSave(fileName, content, options),
}));

const payload: PlanExportPayload = {
  planId: 'plan-1',
  name: 'Budget option',
  lines: [
    { label: 'Rent', category: 'housing', amount: 600000 },
    { label: 'Gold, "21k"', category: 'gold', amount: 400000 },
  ],
  savedAmount: 250000,
  total: 1000000,
  remaining: 750000,
  targetDate: '2027-06-01T00:00:00.000Z',
  generatedAt: '2026-06-01T00:00:00.000Z',
};

describe('plan export builders', () => {
  beforeEach(() => {
    mockSave.mockClear();
  });

  it('builds JSON carrying totals and the estimate marker', () => {
    const result = buildPlanJson(payload);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    const parsed: unknown = JSON.parse(result.value);
    const record = parsed as Record<string, unknown>;
    expect(record.schema).toBe('azib.budget-plan.v1');
    expect(record.estimateNotice).toBe('user-entered-estimates');
    expect(record.currency).toBe('YER');
    expect((record.totals as Record<string, number>).remaining).toBe(750000);
    expect(result.value).not.toContain('price');
  });

  it('escapes commas and quotes in CSV cells', () => {
    const result = buildPlanCsv(payload);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.startsWith('label,category,amount\n')).toBe(true);
    expect(result.value).toContain('"Gold, ""21k"""');
    expect(result.value.endsWith('\n')).toBe(true);
  });

  it('rejects unsafe amounts in either format', () => {
    expect(buildPlanJson({ ...payload, total: -1 }).ok).toBe(false);
    expect(
      buildPlanCsv({ ...payload, lines: [{ label: 'x', category: 'gold', amount: 1.5 }] }).ok,
    ).toBe(false);
  });

  it('sanitises the file base name', () => {
    expect(exportBaseName('plan/../1')).toBe('azib-plan-plan1');
    expect(exportBaseName('')).toBe('azib-plan-local');
  });

  it('writes JSON locally with the JSON mime type', async () => {
    const result = await exportPlanJson(payload);
    expect(result.ok).toBe(true);
    expect(mockSave).toHaveBeenCalledTimes(1);
    const call = mockSave.mock.calls[0];
    expect(call?.[0]).toBe('azib-plan-plan-1.json');
    expect((call?.[2] as { mimeType: string }).mimeType).toBe('application/json');
    expect(saveAndShareTextFile).toBeDefined();
  });

  it('writes CSV locally with the CSV mime type', async () => {
    const result = await exportPlanCsv(payload);
    expect(result.ok).toBe(true);
    const call = mockSave.mock.calls[0];
    expect(call?.[0]).toBe('azib-plan-plan-1.csv');
    expect((call?.[2] as { mimeType: string }).mimeType).toBe('text/csv');
  });

  it('surfaces a boundary failure instead of pretending success', async () => {
    mockSave.mockResolvedValueOnce({
      ok: false as never,
      value: undefined as never,
    });
    const result = await exportPlanJson(payload);
    expect(result.ok).toBe(false);
  });
});
