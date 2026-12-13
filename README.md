# Saroka PDF Tools

Aplikasi web sederhana untuk membuat invoice PDF, menggabungkan beberapa PDF, dan mengekstrak halaman tertentu dari dokumen PDF.

> **Status:** prototipe / MVP. Fitur dasar tersedia di kode, tetapi belum boleh dianggap sebagai layanan produksi tanpa pengujian tambahan, pembatasan ukuran unggahan, dan peninjauan keamanan deployment.

## Fitur yang tersedia

| Fitur | Cara kerja |
| --- | --- |
| Invoice generator | Mengubah nomor invoice, nama klien, daftar item, kuantitas, dan tarif; menampilkan preview lalu menggunakan dialog cetak browser untuk menyimpan sebagai PDF. |
| Merge PDF | Menggabungkan minimal dua file PDF menjadi satu dokumen. |
| Split PDF | Mengekstrak halaman berdasarkan rentang, misalnya `1-3, 5`. |
| Validasi awal PDF | Memeriksa signature `%PDF-` sebelum dokumen diproses dan menangani file yang gagal dibaca. |

## Teknologi

- Next.js 16 (App Router)
- React 19
- TypeScript
- Tailwind CSS 4
- `pdf-lib` untuk membaca, menggabungkan, dan menyalin halaman PDF
- `@react-pdf/renderer` tersedia sebagai dependency untuk kebutuhan PDF React berikutnya

## Menjalankan secara lokal

Persyaratan: Node.js yang kompatibel dengan Next.js 16 dan npm.

```bash
git clone https://github.com/Bagaas-ind/Saroka-PDF-Tools.git
cd Saroka-PDF-Tools
npm install
npm run dev
```

Buka http://localhost:3000.

### Perintah

| Perintah | Fungsi |
| --- | --- |
| `npm run dev` | Menjalankan development server |
| `npm run build` | Membuat production build |
| `npm run start` | Menjalankan production build |
| `npm run lint` | Menjalankan ESLint |

## Rute aplikasi

- `/` — halaman utama dan pilihan alat.
- `/generator` — invoice generator.
- `/manipulate` — merge dan split PDF.
- `POST /api/pdf/merge` — menerima field multipart `files` (minimal dua file).
- `POST /api/pdf/split` — menerima field multipart `file` dan `range`.

## Catatan privasi dan keamanan

- Fitur merge dan split mengirim file ke route API aplikasi untuk diproses di server; jangan mengiklankan fitur ini sebagai pemrosesan lokal di browser.
- Gunakan dokumen uji yang tidak berisi informasi pribadi atau rahasia selama pengembangan.
- Jangan menyimpan file unggahan atau hasil pemrosesan lebih lama dari yang diperlukan.
- API membatasi file split hingga 25 MB; merge hingga 10 file, 25 MB per file, dan 50 MB total. Request dengan `Content-Length` di atas batas juga ditolak sebelum parsing multipart.
- Batas aplikasi tidak menggantikan konfigurasi deployment: tetap atur batas body di platform/server, timeout yang wajar, serta rate limit untuk endpoint pemrosesan.
- File yang memiliki password/enkripsi atau struktur rusak dapat gagal diproses. Validasi signature PDF bukan pengganti validasi parser dan bukan jaminan file aman.
- Jangan menaruh API key, token, atau kredensial di source code maupun variabel environment yang diekspos ke browser.

## Batasan saat ini

- Invoice generator masih berupa template sederhana; belum ada penyimpanan invoice, manajemen pelanggan, pajak, diskon, atau penomoran invoice persisten.
- Tombol cetak invoice menggunakan fitur print browser, sehingga hasil akhir dapat bergantung pada pengaturan browser dan printer/PDF driver.
- Merge dan split belum menyediakan antrean pekerjaan atau progress untuk dokumen besar.
- Belum ada suite automated test yang dikonfigurasi pada `package.json`.
- Rate limit dan batas body pada lapisan deployment tetap perlu dikonfigurasi sebelum aplikasi dibuka untuk publik.

## Kontribusi

Perubahan fitur sebaiknya disertai langkah reproduksi, contoh file PDF sintetis, dan pemeriksaan untuk dokumen valid, rusak, kosong, serta rentang halaman tidak valid. Jangan mengunggah dokumen pribadi atau rahasia ke issue.

## Lisensi

Belum ada file lisensi di repository ini. Pastikan lisensi ditentukan sebelum mendistribusikan atau menerima kontribusi publik.
