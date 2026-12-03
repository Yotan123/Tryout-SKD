# SKD Local Prep (Supabase + Vercel Edition)

Aplikasi web untuk latihan **Tryout CAT SKD CPNS (TWK, TIU, TKP)**, manajemen **Bank Soal**, dan pemindaian soal dari buku cetak menggunakan kamera + **OCR**, siap di-*deploy* gratis ke **Vercel** dengan database **Supabase (PostgreSQL + Storage)**.

## Fitur Utama

- **Dashboard Ringkas (`/`)**: Statistik jumlah soal TWK/TIU/TKP, rata-rata skor, dan riwayat paket tryout.
- **Pemindai Soal Buku (`/scan`)**:
  - **Mode 2 Langkah** (foto soal & opsi, lalu foto kunci & pembahasan) dan **Mode 1 Halaman Utuh**.
  - Mendukung kamera belakang HP secara langsung via HTTPS di Vercel (`getUserMedia`) maupun tombol **Kamera HP / Galeri** (`capture="environment"`).
  - Alat *crop* gambar, unggah potongan gambar soal figural TIU/pembahasan ke **Supabase Storage**, serta **OCR Offline (Tesseract.js)** atau **Gemini Vision API (opsional)**.
  - Draf otomatis tersimpan di browser (`localStorage`).
- **Bank Soal (`/bank-soal`)**: Cari, filter kategori & status latihan, tambah/edit/hapus soal, serta **Export/Import JSON & CSV**.
- **Simulasi CAT SKD (`/tryout`)**:
  - **Simulasi Penuh (Standar BKN)**: 110 soal (30 TWK, 35 TIU, 45 TKP), 100 menit.
  - **Latihan Fokus / Custom**: pilih kategori, jumlah soal, durasi, dan prioritas soal.
  - *Auto-save* setiap klik pilihan ke Supabase, navigasi nomor 1–110, tanda ragu-ragu, dan timer tersinkron saat halaman di-*refresh*.
- **Hasil & Pembahasan (`/hasil/[id]`)**: Penilaian otomatis terhadap Nilai Ambang Batas (TWK ≥ 65, TIU ≥ 80, TKP ≥ 166) beserta perbandingan jawaban dan pembahasan.

---

## Panduan Setup Supabase & Deploy ke Vercel (Gratis)

### 1. Siapkan Project Supabase
1. Buat akun gratis di [supabase.com](https://supabase.com) dan buat **New Project**.
2. Buka **SQL Editor** di dashboard Supabase, lalu salin dan jalankan seluruh isi file [`supabase/schema.sql`](supabase/schema.sql).
   - Script ini membuat tabel `app_meta`, `questions`, `tryout_sessions`, `session_answers`, serta bucket Storage publik `skd-uploads`.
3. Buka **Project Settings → API** dan catat:
   - **Project URL** (`SUPABASE_URL`)
   - **service_role secret key** (`SUPABASE_SERVICE_ROLE_KEY`) — hanya dipakai di server API Next.js, tidak dikirim ke browser.

### 2. Jalankan di Lokal (Opsional untuk Testing)
Salin `.env.example` menjadi `.env.local`, lalu isi nilai dari Supabase:

```env
SUPABASE_URL=https://xxxx.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJ...
SUPABASE_STORAGE_BUCKET=skd-uploads
```

Lalu jalankan:
```bash
npm install
npm run dev
```

### 3. Deploy Gratis ke Vercel
1. Push repositori ini ke GitHub.
2. Buka [vercel.com](https://vercel.com) → **Add New Project** → pilih repo `Tryout-SKD`.
3. Pada bagian **Environment Variables**, tambahkan:
   - `SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `SUPABASE_STORAGE_BUCKET` = `skd-uploads`
   - `GEMINI_API_KEY` *(opsional, jika ingin memakai OCR Gemini Vision tanpa mengetik ulang key di HP)*
4. Klik **Deploy**. Setelah selesai, 15 soal latihan contoh otomatis terisi saat Anda pertama kali membuka dashboard!
