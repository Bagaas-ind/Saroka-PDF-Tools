import { NextRequest, NextResponse } from 'next/server';
import { PDFDocument } from 'pdf-lib';

const MAX_PDF_SIZE_BYTES = 25 * 1024 * 1024;
import { isValidPdfBuffer, parsePageRange } from '@/lib/pdf-utils';

export async function POST(req: NextRequest) {
  try {
    const contentLength = Number(req.headers.get('content-length'));
    if (Number.isFinite(contentLength) && contentLength > 26 * 1024 * 1024) {
      return NextResponse.json({ error: 'Ukuran request melebihi batas pemrosesan PDF.' }, { status: 413 });
    }

    const formData = await req.formData();
    const fileEntry = formData.get('file');
    const file = fileEntry instanceof File ? fileEntry : null;
    const range = (formData.get('range') as string) || '1';

    if (!file || file.size === 0) {
      return NextResponse.json({ error: 'File PDF wajib diunggah.' }, { status: 400 });
    }

    if (file.size > MAX_PDF_SIZE_BYTES) {
      return NextResponse.json({ error: 'Ukuran PDF melebihi batas 25 MB.' }, { status: 413 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const uint8Array = new Uint8Array(arrayBuffer);

    if (!isValidPdfBuffer(uint8Array)) {
      return NextResponse.json({ error: 'Header file biner PDF tidak valid.' }, { status: 422 });
    }

    let srcDoc: PDFDocument;
    try {
      srcDoc = await PDFDocument.load(uint8Array, { ignoreEncryption: true });
    } catch {
      return NextResponse.json({ error: 'Dokumen rusak atau terproteksi enkripsi.' }, { status: 400 });
    }

    const totalPages = srcDoc.getPageCount();
    const targetIndices = parsePageRange(range, totalPages);

    if (targetIndices.length === 0) {
      return NextResponse.json({ error: `Rentang halaman tidak valid. Dokumen memiliki ${totalPages} halaman.` }, { status: 400 });
    }

    const subDoc = await PDFDocument.create();
    const copiedPages = await subDoc.copyPages(srcDoc, targetIndices);
    copiedPages.forEach((page) => subDoc.addPage(page));

    const splittedBytes = await subDoc.save();

    return new NextResponse(Buffer.from(splittedBytes), {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': 'attachment; filename="saroka-split.pdf"',
      },
    });
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error saat split PDF.' }, { status: 500 });
  }
}