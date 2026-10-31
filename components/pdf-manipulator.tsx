'use client';
import React, { useState } from 'react';
import { Merge, Scissors, AlertCircle, FileText, Loader2 } from 'lucide-react';

export function PdfManipulator() {
  const [mergeFiles, setMergeFiles] = useState<File[]>([]);
  const [splitFile, setSplitFile] = useState<File | null>(null);
  const [splitRange, setSplitRange] = useState('1');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleMergeUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) { setMergeFiles(Array.from(e.target.files)); setErrorMessage(null); }
  };

  const executeMerge = async () => {
    if (mergeFiles.length < 2) { setErrorMessage('Pilih minimal 2 file PDF.'); return; }
    setLoading(true); setErrorMessage(null);
    const formData = new FormData();
    mergeFiles.forEach((f) => formData.append('files', f));

    try {
      const res = await fetch('/api/pdf/merge', { method: 'POST', body: formData });
      if (!res.ok) { const data = await res.json(); throw new Error(data.error || 'Gagal.'); }
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a'); a.href = url; a.download = `saroka-merged-${Date.now()}.pdf`; a.click();
      window.URL.revokeObjectURL(url);
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : 'Error jaringan');
    } finally { setLoading(false); }
  };

  const executeSplit = async () => {
    if (!splitFile) { setErrorMessage('Pilih file PDF untuk di-split.'); return; }
    setLoading(true); setErrorMessage(null);
    const formData = new FormData();
    formData.append('file', splitFile);
    formData.append('range', splitRange);

    try {
      const res = await fetch('/api/pdf/split', { method: 'POST', body: formData });
      if (!res.ok) { const data = await res.json(); throw new Error(data.error || 'Gagal.'); }
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a'); a.href = url; a.download = `saroka-split-${Date.now()}.pdf`; a.click();
      window.URL.revokeObjectURL(url);
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : 'Error jaringan');
    } finally { setLoading(false); }
  };

  return (
    <div className="space-y-6">
      {errorMessage && (
        <div className="flex items-center gap-2 p-3 text-sm text-red-600 bg-red-50 rounded-lg border border-red-200">
          <AlertCircle className="w-4 h-4 shrink-0" /><span>{errorMessage}</span>
        </div>
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="border rounded-xl p-5 bg-white flex flex-col justify-between shadow-sm">
          <div>
            <div className="flex items-center gap-2 mb-3"><Merge className="w-5 h-5 text-emerald-500" /><h4 className="font-semibold text-base">Merge PDFs</h4></div>
            <input type="file" multiple accept="application/pdf" onChange={handleMergeUpload} className="text-xs mb-3" />
            {mergeFiles.length > 0 && <p className="text-xs text-emerald-600">{mergeFiles.length} file dipilih.</p>}
          </div>
          <button onClick={executeMerge} disabled={loading || mergeFiles.length < 2} className="mt-4 w-full py-2 bg-emerald-600 text-white rounded text-sm font-semibold disabled:opacity-50">
            {loading ? <Loader2 className="w-4 h-4 animate-spin mx-auto" /> : 'Gabungkan PDF'}
          </button>
        </div>

        <div className="border rounded-xl p-5 bg-white flex flex-col justify-between shadow-sm">
          <div>
            <div className="flex items-center gap-2 mb-3"><Scissors className="w-5 h-5 text-purple-500" /><h4 className="font-semibold text-base">Split PDF</h4></div>
            <input type="file" accept="application/pdf" onChange={(e) => setSplitFile(e.target.files?.[0] || null)} className="text-xs mb-3" />
            <input type="text" value={splitRange} onChange={(e) => setSplitRange(e.target.value)} placeholder="Contoh: 1-3, 5" className="w-full px-3 py-1.5 border rounded text-xs" />
          </div>
          <button onClick={executeSplit} disabled={loading || !splitFile} className="mt-4 w-full py-2 bg-purple-600 text-white rounded text-sm font-semibold disabled:opacity-50">
            {loading ? <Loader2 className="w-4 h-4 animate-spin mx-auto" /> : 'Ekstrak Halaman'}
          </button>
        </div>
      </div>
    </div>
  );
}