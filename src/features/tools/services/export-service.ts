// Local-only plan export (JSON / CSV). No network, no upload, no PDF here.
// PDF is a separate, still-blocked step (embedded Cairo font + expo-asset).
import { AppError } from '@/core/errors';
import { ok, type Result } from '@/core/result';
import {
  saveAndShareTextFile,
  type SavedExport,
} from '@/features/settings/export-file';
import { isSafeAmount } from '../budget/state/engine';

export interface PlanExportLine {
  readonly label: string;
  readonly category: string;
  readonly amount: number;
}

export interface PlanExportPayload {
  readonly planId: string;
  readonly name: string;
  readonly lines: readonly PlanExportLine[];
  readonly savedAmount: number;
  readonly total: number;
  readonly remaining: number;
  readonly targetDate: string | null;
  readonly generatedAt: string;
}

/** Stable, filesystem-safe base name. */
export function exportBaseName(planId: string): string {
  const safe = planId.replace(/[^A-Za-z0-9-]/g, '').slice(0, 40);
  return `azib-plan-${safe.length > 0 ? safe : 'local'}`;
}

export function buildPlanJson(payload: PlanExportPayload): Result<string> {
  if (!isSafeAmount(payload.total) || !isSafeAmount(payload.savedAmount)) {
    return { ok: false, error: AppError.validation({ code: 'INVALID_EXPORT_AMOUNT' }) };
  }
  return ok(
    JSON.stringify(
      {
        schema: 'azib.budget-plan.v1',
        // Estimates entered by the user. Not prices, not offers.
        estimateNotice: 'user-entered-estimates',
        currency: 'YER',
        planId: payload.planId,
        name: payload.name,
        generatedAt: payload.generatedAt,
        targetDate: payload.targetDate,
        totals: {
          total: payload.total,
          saved: payload.savedAmount,
          remaining: payload.remaining,
        },
        lines: payload.lines.map((line) => ({
          label: line.label,
          category: line.category,
          amount: line.amount,
        })),
      },
      null,
      2,
    ),
  );
}

function csvCell(value: string): string {
  const needsQuotes = /[",\n\r]/.test(value);
  const escaped = value.replace(/"/g, '""');
  return needsQuotes ? `"${escaped}"` : escaped;
}

/**
 * CSV column ids are a stable DATA schema (machine-readable), not UI text.
 * Amounts stay whole integers so spreadsheets never re-round money.
 */
export function buildPlanCsv(payload: PlanExportPayload): Result<string> {
  for (const line of payload.lines) {
    if (!isSafeAmount(line.amount)) {
      return { ok: false, error: AppError.validation({ code: 'INVALID_EXPORT_AMOUNT' }) };
    }
  }
  const rows: string[] = ['label,category,amount'];
  for (const line of payload.lines) {
    rows.push(
      `${csvCell(line.label)},${csvCell(line.category)},${String(line.amount)}`,
    );
  }
  return ok(`${rows.join('\n')}\n`);
}

export async function exportPlanJson(
  payload: PlanExportPayload,
): Promise<Result<SavedExport>> {
  const content = buildPlanJson(payload);
  if (!content.ok) return content;
  return saveAndShareTextFile(`${exportBaseName(payload.planId)}.json`, content.value, {
    mimeType: 'application/json',
    uti: 'public.json',
  });
}

export async function exportPlanCsv(
  payload: PlanExportPayload,
): Promise<Result<SavedExport>> {
  const content = buildPlanCsv(payload);
  if (!content.ok) return content;
  return saveAndShareTextFile(`${exportBaseName(payload.planId)}.csv`, content.value, {
    mimeType: 'text/csv',
    uti: 'public.comma-separated-values-text',
  });
}
