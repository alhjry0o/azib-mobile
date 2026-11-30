import { Platform } from 'react-native';
import { buildPlanHtml, exportPlanPdf, resetPdfFontCache } from '../pdf-service';

const mockDownloadAsync = jest.fn(async () => undefined);
const mockFromModule = jest.fn((_id: number) => ({
  downloadAsync: mockDownloadAsync,
  localUri: 'file://cairo.ttf',
}));
const mockBase64 = jest.fn(async () => 'QUJD');
const mockPrint = jest.fn(async (_options: unknown) => ({ uri: 'file://plan.pdf' }));
const mockShare = jest.fn(async (_uri: string, _options?: unknown) => ({
  ok: true as const,
  value: { uri: 'file://plan.pdf', shared: true },
}));

jest.mock('react-native', () => ({ Platform: { OS: 'ios' } }));
jest.mock('@expo-google-fonts/cairo', () => ({ Cairo_600SemiBold: 11, Cairo_700Bold: 22 }));
jest.mock('expo-asset', () => ({
  Asset: { fromModule: (id: number) => mockFromModule(id) },
}));
jest.mock('expo-file-system', () => ({
  File: class {
    constructor(_uri: string) {
      void _uri;
    }
    async base64(): Promise<string> {
      return mockBase64();
    }
  },
}));
jest.mock('expo-print', () => ({
  printToFileAsync: (options: unknown) => mockPrint(options),
}));
jest.mock('@/features/settings/export-file', () => ({
  shareExistingFile: (uri: string, options?: unknown) => mockShare(uri, options),
}));

const content = {
  title: 'Budget option',
  estimateNotice: 'User-entered estimates only.',
  generatedLabel: 'Generated: 2026-06-01',
  emptyLabel: 'No items.',
  totalText: 'Total: 1,000,000 YER',
  savedText: 'Saved: 250,000 YER',
  remainingText: 'Remaining: 750,000 YER',
  colLabel: 'Item',
  colCategory: 'Category',
  colAmount: 'Amount (YER)',
  lines: [
    { label: 'Rent', category: 'Housing', amount: '600,000' },
    { label: '<script>alert(1)</script>', category: 'Gold', amount: '400,000' },
  ],
};

describe('buildPlanHtml', () => {
  it('is RTL Arabic with both embedded font weights', () => {
    const html = buildPlanHtml(content, { regular: 'QUJD', bold: 'REVG' });
    expect(html).toContain('<html lang="ar" dir="rtl">');
    expect(html).toContain('data:font/ttf;base64,QUJD');
    expect(html).toContain('data:font/ttf;base64,REVG');
    expect(html).toContain('direction:rtl');
  });

  it('escapes user-authored labels so no HTML is injected', () => {
    const html = buildPlanHtml(content, { regular: 'QUJD', bold: 'REVG' });
    expect(html).not.toContain('<script>alert(1)</script>');
    expect(html).toContain('&lt;script&gt;');
  });

  it('renders an honest empty note when there are no lines', () => {
    const html = buildPlanHtml({ ...content, lines: [] }, { regular: 'QUJD', bold: 'REVG' });
    expect(html).toContain('No items.');
    expect(html).not.toContain('<table>');
  });
});

describe('exportPlanPdf', () => {
  beforeEach(() => {
    (Platform as { OS: string }).OS = 'ios';
    resetPdfFontCache();
    mockDownloadAsync.mockClear();
    mockFromModule.mockClear();
    mockBase64.mockClear();
    mockPrint.mockClear();
    mockShare.mockClear();
    mockDownloadAsync.mockImplementation(async () => undefined);
    mockBase64.mockImplementation(async () => 'QUJD');
    mockPrint.mockImplementation(async () => ({ uri: 'file://plan.pdf' }));
  });

  it('prints locally and shares the produced file as a PDF', async () => {
    const result = await exportPlanPdf(content);
    expect(result.ok).toBe(true);
    expect(mockPrint).toHaveBeenCalledTimes(1);
    const printed = mockPrint.mock.calls[0]?.[0] as { html: string };
    expect(printed.html).toContain('dir="rtl"');
    expect(printed.html).toContain('data:font/ttf;base64,QUJD');
    expect(mockShare).toHaveBeenCalledWith('file://plan.pdf', {
      mimeType: 'application/pdf',
      uti: 'com.adobe.pdf',
    });
  });

  it('loads each font once and reuses the cache on the next export', async () => {
    await exportPlanPdf(content);
    await exportPlanPdf(content);
    expect(mockFromModule).toHaveBeenCalledTimes(2);
    expect(mockPrint).toHaveBeenCalledTimes(2);
  });

  it('refuses on web before touching fonts or the printer', async () => {
    (Platform as { OS: string }).OS = 'web';
    const result = await exportPlanPdf(content);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error.meta.code).toBe('PDF_WEB_UNSUPPORTED');
    expect(mockFromModule).not.toHaveBeenCalled();
    expect(mockPrint).not.toHaveBeenCalled();
    expect(mockShare).not.toHaveBeenCalled();
  });

  it('surfaces a font failure and never prints', async () => {
    mockDownloadAsync.mockImplementation(async () => {
      throw new Error('asset failed');
    });
    const result = await exportPlanPdf(content);
    expect(result.ok).toBe(false);
    expect(mockPrint).not.toHaveBeenCalled();
    expect(mockShare).not.toHaveBeenCalled();
  });

  it('surfaces a print failure and never shares', async () => {
    mockPrint.mockImplementation(async () => {
      throw new Error('print failed');
    });
    const result = await exportPlanPdf(content);
    expect(result.ok).toBe(false);
    expect(mockShare).not.toHaveBeenCalled();
  });

  it('reloads fonts after a failure instead of caching a broken pair', async () => {
    mockBase64.mockImplementationOnce(async () => '');
    const first = await exportPlanPdf(content);
    expect(first.ok).toBe(false);
    const second = await exportPlanPdf(content);
    expect(second.ok).toBe(true);
    expect(mockPrint).toHaveBeenCalledTimes(1);
  });
});
