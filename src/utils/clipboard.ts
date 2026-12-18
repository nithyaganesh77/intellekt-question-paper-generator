import { sanitizeFilenameSegment } from './sanitize';

export interface CopyResult {
  success: boolean;
  method: 'clipboard-api' | 'exec-command' | 'failed';
}

/**
 * Copies text to the clipboard using Navigator Clipboard API with execCommand fallback.
 * If both fail (e.g., restricted permissions), returns success: false so UI can show fallback modal.
 */
export async function copyToClipboard(text: string): Promise<CopyResult> {
  if (
    typeof navigator !== 'undefined' &&
    navigator.clipboard &&
    typeof navigator.clipboard.writeText === 'function'
  ) {
    try {
      await navigator.clipboard.writeText(text);
      return { success: true, method: 'clipboard-api' };
    } catch {
      // Fall through to execCommand fallback
    }
  }

  if (typeof document !== 'undefined') {
    try {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.left = '-9999px';
      textarea.style.top = '0';
      document.body.appendChild(textarea);
      textarea.select();
      textarea.setSelectionRange(0, text.length);
      const copied =
        typeof document.execCommand === 'function' &&
        document.execCommand('copy');
      document.body.removeChild(textarea);
      if (copied) {
        return { success: true, method: 'exec-command' };
      }
    } catch {
      // Fall through to failed
    }
  }

  return { success: false, method: 'failed' };
}

/**
 * Downloads text content as a file (.txt, .md, or .json) locally in the browser.
 */
export function downloadTextFile(
  content: string,
  filename: string,
  mimeType = 'text/plain;charset=utf-8'
): void {
  const safeBase = filename
    .split('.')
    .map((part, idx, arr) =>
      idx === arr.length - 1 ? part.replace(/[^a-zA-Z0-9]/g, '') : sanitizeFilenameSegment(part)
    )
    .join('.');

  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = safeBase || 'prompt.txt';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
