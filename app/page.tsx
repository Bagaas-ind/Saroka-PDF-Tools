import Link from 'next/link';
import { FileText, Combine } from 'lucide-react';

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-50 p-8 md:p-24 font-sans">
      <div className="max-w-4xl mx-auto text-center">
        <h1 className="text-4xl font-extrabold text-slate-900 mb-4">Saroka PDF Tools</h1>
        <p className="text-slate-500 mb-10">Pilih alat yang ingin kamu gunakan.</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Link href="/generator" className="p-6 bg-white rounded-xl shadow-sm border hover:shadow-md transition">
            <FileText className="w-10 h-10 text-blue-500 mb-4 mx-auto" />
            <h2 className="text-xl font-bold">PDF Generator</h2>
            <p className="text-sm text-slate-500 mt-2">Buat invoice dengan live preview.</p>
          </Link>
          <Link href="/manipulate" className="p-6 bg-white rounded-xl shadow-sm border hover:shadow-md transition">
            <Combine className="w-10 h-10 text-emerald-500 mb-4 mx-auto" />
            <h2 className="text-xl font-bold">Merge & Split</h2>
            <p className="text-sm text-slate-500 mt-2">Gabungkan atau pisahkan file PDF.</p>
          </Link>
        </div>
      </div>
    </main>
  );
}