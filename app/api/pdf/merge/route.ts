import { NextRequest, NextResponse } from 'next/server';
import { PDFDocument } from 'pdf-lib';
import { isValidPdfBuffer } from '@/lib/pdf-utils';

const MAX_FILE_SIZE_BYTES = 25 * 1024 * 1024;
const MAX_TOTAL_SIZE_BYTES = 50 * 1024 * 1024;
const MAX_MERGE_FILES = 10;

export async function POST(req: NextRequest) {
  try {
    const contentLength = Number(req.headers.get('content-length'));
    if (Number.isFinite(contentLength) && contentLength > 55 * 1024 * 1024) {
      return NextResponse.json({ error: 'Ukuran request melebihi batas penggabungan PDF.' }, { status: 413 });
    }

    const formData = await req.formData();
    const entries = formData.getAll('files');
    if (entries.some((entry) => !(entry instanceof File))) {
      return NextResponse.json({ error: 'Semua input harus berupa file PDF.' }, { status: 400 });
    }
    const files = entries as File[];

    if (!files || files.length < 2) {
      return NextResponse.json({ error: 'Minimal butuh 2 file PDF untuk digabungkan.' }, { status: 400 });
    }

    if (files.length > MAX_MERGE_FILES) {
      return NextResponse.json({ error: 'Maksimal 10 file PDF dalam satu proses.' }, { status: 413 });
    }

    const totalSize = files.reduce((total, file) => total + file.size, 0);
    if (files.some((file) => file.size === 0 || file.size > MAX_FILE_SIZE_BYTES) || totalSize > MAX_TOTAL_SIZE_BYTES) {
      return NextResponse.json({ error: 'Setiap file harus berukuran 1–25 MB dan total unggahan maksimal 50 MB.' }, { status: 413 });
    }

    const mergedPdf = await PDFDocument.create();

    for (const [idx, file] of files.entries()) {
      const arrayBuffer = await file.arrayBuffer();
      const uint8Array = new Uint8Array(arrayBuffer);

      if (!isValidPdfBuffer(uint8Array)) {
        return NextResponse.json({ error: `File "${file.name}" bukan format biner PDF valid.` }, { status: 422 });
      }

      try {
        const pdf = await PDFDocument.load(uint8Array, { ignoreEncryption: true });
        const copiedPages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
        copiedPages.forEach((page) => mergedPdf.addPage(page));
      } catch {
        return NextResponse.json({ error: `File ke-${idx + 1} ("${file.name}") rusak atau diproteksi password.` }, { status: 400 });
      }
    }

    const mergedBytes = await mergedPdf.save();

    return new NextResponse(Buffer.from(mergedBytes), {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': 'attachment; filename="saroka-merged.pdf"',
      },
    });
  } catch (error) {
    return NextResponse.json({ error: 'Gagal memproses penggabungan PDF.' }, { status: 500 });
  }
}