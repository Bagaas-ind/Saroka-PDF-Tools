'use client';
import React, { useState, useRef } from 'react';
import { Printer, Plus, Trash2 } from 'lucide-react';

interface InvoiceItem { id: string; description: string; quantity: number; rate: number; }

export function PdfGenerator() {
  const [invoiceNo, setInvoiceNo] = useState('INV-2026-001');
  const [clientName, setClientName] = useState('Acme Corp');
  const [items, setItems] = useState<InvoiceItem[]>([
    { id: '1', description: 'Cloud Architecture Setup', quantity: 1, rate: 1200 },
  ]);
  const previewRef = useRef<HTMLDivElement>(null);

  const addItem = () => setItems((prev) => [...prev, { id: crypto.randomUUID(), description: 'New Task', quantity: 1, rate: 50 }]);
  const removeItem = (id: string) => setItems((prev) => prev.filter((item) => item.id !== id));
  const calculateSubtotal = () => items.reduce((sum, item) => sum + item.quantity * item.rate, 0);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      <div className="lg:col-span-5 bg-white border rounded-xl p-6 shadow-sm space-y-4 print:hidden">
        <h3 className="font-semibold text-lg border-b pb-2">Invoice Settings</h3>
        <input type="text" className="w-full px-3 py-2 border rounded text-sm" value={invoiceNo} onChange={(e) => setInvoiceNo(e.target.value)} />
        <input type="text" className="w-full px-3 py-2 border rounded text-sm" value={clientName} onChange={(e) => setClientName(e.target.value)} />
        <button onClick={addItem} className="flex items-center gap-1 text-xs text-blue-600 font-medium"><Plus className="w-4 h-4" /> Tambah Item</button>
        {items.map((item, idx) => (
          <div key={item.id} className="flex gap-2 items-center">
            <input className="flex-1 px-2 py-1 border rounded text-xs" value={item.description} onChange={(e) => setItems((prev) => prev.map((it, i) => (i === idx ? { ...it, description: e.target.value } : it)))} />
            <input type="number" className="w-16 px-2 py-1 border rounded text-xs" value={item.quantity} onChange={(e) => setItems((prev) => prev.map((it, i) => (i === idx ? { ...it, quantity: Number(e.target.value) } : it)))} />
            <input type="number" className="w-20 px-2 py-1 border rounded text-xs" value={item.rate} onChange={(e) => setItems((prev) => prev.map((it, i) => (i === idx ? { ...it, rate: Number(e.target.value) } : it)))} />
            <button onClick={() => removeItem(item.id)} className="text-red-500 p-1"><Trash2 className="w-4 h-4" /></button>
          </div>
        ))}
        <button onClick={() => window.print()} className="w-full mt-4 bg-blue-600 text-white py-2.5 rounded text-sm font-medium"><Printer className="w-4 h-4 inline mr-2" /> Cetak PDF</button>
      </div>

      <div className="lg:col-span-7 flex justify-center">
        <div ref={previewRef} id="pdf-preview-canvas" className="w-full max-w-[595px] min-h-[842px] bg-white text-zinc-900 border p-12 shadow-2xl flex flex-col justify-between print:m-0 print:border-none print:shadow-none print:max-w-none print:w-full">
          <div>
            <h1 className="text-2xl font-black">INVOICE</h1>
            <p className="text-xs text-zinc-500 mb-6">Ref: {invoiceNo}</p>
            <p className="text-sm font-bold">Tertuju: {clientName}</p>
            <table className="w-full text-left mt-8 text-sm border-collapse">
              <thead><tr className="border-b text-xs text-zinc-400"><th className="pb-2">Deskripsi</th><th className="pb-2 text-center">Qty</th><th className="pb-2 text-right">Total</th></tr></thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.id} className="border-b border-zinc-100">
                    <td className="py-3">{item.description}</td><td className="py-3 text-center">{item.quantity}</td><td className="py-3 text-right">${(item.quantity * item.rate).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="text-right border-t pt-4 mt-8"><span className="text-xs text-zinc-500">Total:</span><span className="text-2xl font-bold ml-2">${calculateSubtotal().toLocaleString()}</span></div>
        </div>
      </div>
    </div>
  );
}