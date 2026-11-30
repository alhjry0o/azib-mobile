// The ONLY module that touches expo-print (ADR-0022).
// Native only: expo-print has no web implementation and the web FileSystemFile
// exposes no base64(), so the web branch refuses honestly instead of crashing.
// Everything is local: the font is a Metro-bundled asset copied to caches, and
// the PDF is written by the OS print service. No network, no upload.
import { Platform } from 'react-native';
import { Cairo_600SemiBold, Cairo_700Bold } from '@expo-google-fonts/cairo';
import { Asset } from 'expo-asset';
import { File } from 'expo-file-system';
import * as Print from 'expo-print';
import { AppError, toAppError } from '@/core/errors';
import { ok, type Result } from '@/core/result';
import { shareExistingFile, type SavedExport } from '@/features/settings/export-file';

export interface PdfPlanLine {
  readonly label: string;
  readonly category: string;
  /** Pre-formatted by the caller (format.number + unit from i18n). */
  readonly amount: string;
}

export interface PdfPlanContent {
  readonly title: string;
  readonly estimateNotice: string;
  readonly generatedLabel: string;
  readonly emptyLabel: string;
  readonly totalText: string;
  readonly savedText: string;
  readonly remainingText: string;
  readonly colLabel: string;
  readonly colCategory: string;
  readonly colAmount: string;
  readonly lines: readonly PdfPlanLine[];
}

interface FontPair {
  readonly regular: string;
  readonly bold: string;
}

let fontCache: FontPair | null = null;

/** Test/maintenance helper: forces the next export to reload the fonts. */
export function resetPdfFontCache(): void {
  fontCache = null;
}

function esc(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

async function loadFontBase64(assetModule: number): Promise<Result<string>> {
  try {
    const asset = Asset.fromModule(assetModule);
    await asset.downloadAsync();
    const uri = asset.localUri;
    if (!uri) {
      return { ok: false, error: AppError.fromKind('Unknown', { code: 'FONT_URI_MISSING' }) };
    }
    const base64 = await new File(uri).base64();
    if (!base64) {
      return { ok: false, error: AppError.fromKind('Unknown', { code: 'FONT_EMPTY' }) };
    }
    return ok(base64);
  } catch (caught) {
    return { ok: false, error: toAppError(caught) };
  }
}

async function loadFonts(): Promise<Result<FontPair>> {
  if (fontCache) return ok(fontCache);
  const regular = await loadFontBase64(Cairo_600SemiBold);
  if (!regular.ok) return regular;
  const bold = await loadFontBase64(Cairo_700Bold);
  if (!bold.ok) return bold;
  const pair: FontPair = Object.freeze({ regular: regular.value, bold: bold.value });
  fontCache = pair;
  return ok(pair);
}

/** Pure HTML builder. RTL + embedded Cairo via data-URI. Unit-testable. */
export function buildPlanHtml(content: PdfPlanContent, fonts: FontPair): string {
  const rows = content.lines
    .map(
      (line) =>
        `<tr><td>${esc(line.label)}</td><td>${esc(line.category)}</td><td>${esc(line.amount)}</td></tr>`,
    )
    .join('');
  const table =
    content.lines.length === 0
      ? `<p class="empty">${esc(content.emptyLabel)}</p>`
      : `<table><thead><tr><th>${esc(content.colLabel)}</th><th>${esc(content.colCategory)}</th><th>${esc(content.colAmount)}</th></tr></thead><tbody>${rows}</tbody></table>`;

  return [
    '<!DOCTYPE html>',
    '<html lang="ar" dir="rtl">',
    '<head><meta charset="utf-8" />',
    '<meta name="viewport" content="width=device-width, initial-scale=1" />',
    '<style>',
    `@font-face{font-family:'CairoPDF';font-weight:400;src:url(data:font/ttf;base64,${fonts.regular}) format('truetype');}`,
    `@font-face{font-family:'CairoPDF';font-weight:700;src:url(data:font/ttf;base64,${fonts.bold}) format('truetype');}`,
    "body{font-family:'CairoPDF',sans-serif;direction:rtl;text-align:right;margin:24px;color:#111111;}",
    'h1{font-size:20px;font-weight:700;margin:0 0 8px;}',
    '.notice{font-size:11px;color:#555555;margin:0 0 16px;}',
    '.totals{font-size:13px;margin:0 0 16px;padding:0;list-style:none;}',
    '.totals li{margin-bottom:4px;}',
    'table{width:100%;border-collapse:collapse;font-size:12px;}',
    'th,td{border-bottom:1px solid #dddddd;padding:6px;text-align:right;}',
    'th{font-weight:700;}',
    '.empty{font-size:12px;color:#555555;}',
    '.generated{font-size:10px;color:#777777;margin-top:16px;}',
    '</style></head><body>',
    `<h1>${esc(content.title)}</h1>`,
    `<p class="notice">${esc(content.estimateNotice)}</p>`,
    '<ul class="totals">',
    `<li>${esc(content.totalText)}</li>`,
    `<li>${esc(content.savedText)}</li>`,
    `<li>${esc(content.remainingText)}</li>`,
    '</ul>',
    table,
    `<p class="generated">${esc(content.generatedLabel)}</p>`,
    '</body></html>',
  ].join('');
}

/**
 * Build a PDF locally and open the share sheet.
 * Web is refused honestly (expo-print is native-only).
 */
export async function exportPlanPdf(content: PdfPlanContent): Promise<Result<SavedExport>> {
  if (Platform.OS === 'web') {
    return {
      ok: false,
      error: AppError.fromKind('Unknown', { code: 'PDF_WEB_UNSUPPORTED' }),
    };
  }
  const fonts = await loadFonts();
  if (!fonts.ok) {
    fontCache = null;
    return fonts;
  }
  try {
    const html = buildPlanHtml(content, fonts.value);
    const printed = await Print.printToFileAsync({ html });
    const uri = printed.uri;
    if (!uri) {
      return { ok: false, error: AppError.fromKind('Unknown', { code: 'PDF_NO_URI' }) };
    }
    return await shareExistingFile(uri, {
      mimeType: 'application/pdf',
      uti: 'com.adobe.pdf',
    });
  } catch (caught) {
    fontCache = null;
    return { ok: false, error: toAppError(caught) };
  }
}
