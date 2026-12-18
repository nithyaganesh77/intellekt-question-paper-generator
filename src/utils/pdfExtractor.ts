import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { normalizeTextInput } from './sanitize';

// Configure PDF.js worker using local Vite asset URL (no external CDN needed)
if (typeof window !== 'undefined' && pdfjsLib.GlobalWorkerOptions) {
  pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;
}

export interface PdfExtractionResult {
  extractedText: string;
  pageCount: number;
  isScannedOrUnreadable: boolean;
  warningMessage?: string;
}

/**
 * Extracts text from a local PDF File using PDF.js.
 * Detects scanned/image-only PDFs where extractable text is absent or negligible.
 */
export async function extractTextFromPdfFile(
  file: File
): Promise<PdfExtractionResult> {
  try {
    const arrayBuffer = await file.arrayBuffer();
    const loadingTask = pdfjsLib.getDocument({
      data: new Uint8Array(arrayBuffer),
      useSystemFonts: true,
    });
    const pdf = await loadingTask.promise;
    const pageCount = pdf.numPages;
    const pageTexts: string[] = [];

    for (let pageNum = 1; pageNum <= pageCount; pageNum++) {
      const page = await pdf.getPage(pageNum);
      const textContent = await page.getTextContent();
      const strings = textContent.items
        .map((item) => ('str' in item ? item.str : ''))
        .filter(Boolean);
      const pageStr = normalizeTextInput(strings.join(' '));
      if (pageStr) {
        pageTexts.push(`--- Page ${pageNum} ---\n${pageStr}`);
      }
    }

    const combined = pageTexts.join('\n\n').trim();
    const meaningfulChars = combined.replace(/\s+/g, '').replace(/---Page\d+---/g, '').length;
    const isScannedOrUnreadable = meaningfulChars < 30;

    if (isScannedOrUnreadable) {
      return {
        extractedText: combined,
        pageCount,
        isScannedOrUnreadable: true,
        warningMessage: `"${file.name}" appears to be a scanned or image-based PDF (${pageCount} page${pageCount === 1 ? '' : 's'}) with little or no extractable text. You must attach this file manually in Gemini.`,
      };
    }

    return {
      extractedText: combined,
      pageCount,
      isScannedOrUnreadable: false,
    };
  } catch (error) {
    const reason =
      error instanceof Error ? error.message : 'Unable to parse PDF file.';
    return {
      extractedText: '',
      pageCount: 0,
      isScannedOrUnreadable: true,
      warningMessage: `Could not extract text from "${file.name}" (${reason}). Please attach this PDF manually in Gemini.`,
    };
  }
}

/**
 * Reads a plain text or markdown file locally.
 */
export async function extractTextFromTextFile(file: File): Promise<string> {
  const raw = await file.text();
  return normalizeTextInput(raw);
}
