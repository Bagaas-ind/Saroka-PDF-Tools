import { NextRequest, NextResponse } from 'next/server';
import { PDFDocument } from 'pdf-lib';
import { isValidPdfBuffer } from '@/lib/pdf-utils';

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const files = formData.getAll('files') as File[];

    if (!files || files.length < 2) {
      return NextResponse.json({ error: 'Minimal butuh 2 file PDF untuk digabungkan.' }, { status: 400 });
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