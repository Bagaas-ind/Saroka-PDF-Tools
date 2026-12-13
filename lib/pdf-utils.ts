import { PDFDocument } from 'pdf-lib';

export function isValidPdfBuffer(buffer: Uint8Array | Buffer): boolean {
  if (!buffer || buffer.length < 5) return false;
  const header = buffer.subarray(0, 5);
  return (
    header[0] === 0x25 &&
    header[1] === 0x50 &&
    header[2] === 0x44 &&
    header[3] === 0x46 &&
    header[4] === 0x2d
  );
}

export function parsePageRange(rangeStr: string, maxPages: number): number[] {
  if (!Number.isSafeInteger(maxPages) || maxPages < 1) return [];
  if (typeof rangeStr !== 'string' || !rangeStr.trim()) return [];

  const pages = new Set<number>();
  const parts = rangeStr.split(',');

  for (const rawPart of parts) {
    const part = rawPart.trim();
    if (!part) return [];

    const rangeMatch = /^(\d+)\s*-\s*(\d+)$/.exec(part);
    const singleMatch = /^(\d+)$/.exec(part);

    if (rangeMatch) {
      const start = Number(rangeMatch[1]);
      const end = Number(rangeMatch[2]);
      if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end)) return [];
      if (start < 1 || end > maxPages || start > end) return [];

      for (let page = start; page <= end; page += 1) {
        pages.add(page - 1);
      }
      continue;
    }

    if (singleMatch) {
      const page = Number(singleMatch[1]);
      if (!Number.isSafeInteger(page) || page < 1 || page > maxPages) return [];
      pages.add(page - 1);
      continue;
    }

    return [];
  }

  return Array.from(pages).sort((a, b) => a - b);
}
