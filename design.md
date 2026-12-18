# SKD Local Prep — Design System

Aplikasi web lokal pribadi untuk tryout CAT SKD CPNS, Bank Soal, dan pemindaian soal buku. Data di rancangan bersifat ilustratif.

## Design Principles

- **Baca seperti di kertas:** Light Mode, putih, border 1px, tanpa bayangan, gradien, atau animasi dekoratif. Gunakan transition: none atau maksimal 80ms linear.
- **Status jelas:** warna selalu didampingi label atau simbol. Gunakan fokus keyboard 2px dan target sentuh minimal 44×44px.
- **Lokal dan dapat dikoreksi:** jaga draf OCR serta progres ujian. Tawarkan unggah foto atau input manual jika kamera gagal. Ponsel memerlukan origin aman untuk akses kamera; localhost ponsel bukan alamat komputer.

## Color Palette — Hex & Token

| Token | Hex | Fungsi |
|---|---|---|
| background | #F8F9FA | Latar utama |
| surface / on-primary | #FFFFFF | Kartu / teks CTA |
| border | #E2E8F0 | Garis kartu 1px |
| border-control | #64748B | Batas kontrol |
| text-primary | #0F172A | Judul dan isi |
| text-secondary | #475569 | Metadata |
| primary | #1E40AF | CTA, fokus, nomor aktif |
| selected-bg | #EFF6FF | Opsi dipilih |
| success-bg / success-text | #DCFCE7 / #166534 | Dijawab, benar, lulus |
| warning-bg / warning-text | #FEF3C7 / #92400E | Ragu-ragu |
| error-bg / error-text | #FEE2E2 / #991B1B | Salah, tidak lulus |
| neutral-bg / neutral-text | #F1F5F9 / #475569 | Belum dijawab |

## Typography Scale

Inter: judul halaman 32/40 desktop dan 24/32 mobile, judul bagian 20/28, soal 18/28,8 desktop dan 16/25,6 mobile, isi dan label UI 14/20, bidang mobile 16/24, metadata 12/16. Timer: JetBrains Mono 22/28, Medium.

## Spacing & Grid System

Skala 4, 8, 12, 16, 20, 24, 32, 40, 48px. Radius 6px kontrol, 8px kartu. Desktop 1280–1440px: 12 kolom, margin 40px, gutter 24px. Mobile 375–412px: 4 kolom, margin 16px, gutter 12px; alur scanner satu kolom.

## Component Specifications

| Komponen | Spesifikasi |
|---|---|
| Button | Min. 44px, radius 6px, primary dan secondary; fokus, nonaktif, sibuk. |
| Input | Min. 44px, label tetap terlihat, radius 6px; fokus, galat dengan pesan, nonaktif. |
| Radio Option | Min. 56px, seluruh baris klik; dipilih dengan border biru dan indikator terisi. |
| Question Grid | 10×11, sel 28px, sela 4px; kosong, dijawab, ragu, aktif. Aktif adalah outline terpisah dari status jawaban. |
| Camera Frame | Contoh 358×224px; panduan crop kontras tinggi. Siap, pratinjau, OCR berjalan, izin ditolak, gagal. |

## Layout Blueprint

### 1. Dashboard Ringkas — Desktop

Navigasi Ringkasan, Bank Soal, Riwayat. Aksi **Mulai Tryout Baru** dan **Scan Soal dari Buku**, jumlah soal TWK/TIU/TKP serta rata-rata skor, lalu riwayat paket dan badge Lulus/Tidak Lulus. Bank Soal menyediakan pencarian, filter kategori, edit dan hapus dengan konfirmasi.

### 2. Pemindai Kamera & Input Soal — Mobile

Mode **Foto Soal & Opsi** dan **Foto Pembahasan**, viewfinder dengan crop guide, lalu form OCR tepat di bawah pratinjau: dropdown kategori, textarea soal, opsi A–E, kunci untuk TWK/TIU atau bobot 1–5 per opsi TKP, textarea pembahasan, **Simpan ke Database**. Periksa hasil OCR sebelum menyimpan; jaga draf saat gagal.

### 3. Simulasi Tryout CAT — Desktop

Top bar tetap berisi judul paket, kategori, timer, dan **Selesai Ujian**. Kiri 70%: nomor, soal, slot gambar bila ada, lima pilihan, **Sebelumnya**, **Tandai Ragu-ragu**, **Simpan & Lanjutkan**. Kanan 30%: grid 1–110 dan legenda. Konfirmasi sebelum selesai; saat waktu habis simpan progres terakhir.

### 4. Hasil & Pembahasan Tryout — Desktop

Ringkasan skor TWK vs PG 65, TIU vs PG 80, TKP vs PG 166, dan Total Skor. Lulus jika semua ambang paket terpenuhi. Ulasan menyajikan jawaban pengguna, kunci atau bobot TKP, dan pembahasan hasil pindaian; tampilkan status jika pembahasan belum tersedia.

## Acuan Teknis Implementasi

Ukuran di bawah dalam CSS px. Tinggi acuan adalah tinggi rancangan, bukan batas tinggi konten. Data pada mockup bersifat ilustratif.

| **Layar** | **Ukuran acuan** | **Fungsi area utama** |
|---|---|---|
| Dashboard Ringkas | 1360 × 919 | Header navigasi dan status lokal; aksi mulai/scan; empat statistik; tabel riwayat kelulusan; Bank Soal dengan pencarian, filter, edit dan hapus. |
| Pemindai Kamera | 390 × 1551 | Header kembali; dua mode foto; pratinjau dan foto ulang; form koreksi OCR serta penyimpanan. |
| Simulasi Tryout CAT | 1360 × 900 | Header paket, kategori, timer dan selesai; kartu soal dan opsi; navigasi nomor dan legenda progres. |
| Hasil & Pembahasan | 1360 × 1120 | Identitas sesi dan kembali; tiga kartu nilai dan ambang kelulusan; total; filter dan perbandingan jawaban disertai pembahasan. |

### Ukuran, ketebalan, dan komponen

- **Tipografi:** Inter Bold 700 untuk judul 32/40 desktop, 24/32 mobile dan skor 32/40. Semi Bold 600 untuk judul bagian 20/28, label 14/20 serta metadata dan nomor grid 12/16. Regular 400 untuk isi UI 14/20, formulir mobile 16/24 dan isi soal 18/28,8 (desktop) atau 16/25,6 (mobile). Timer memakai JetBrains Mono Medium 500, 22/28, dalam format jam:menit:detik.
- **Header:** dashboard/hasil 68 dengan inset 40; CAT 92 dengan inset 40; pemindai 56 dengan inset 16. Saat ujian digulir, pertahankan timer dan aksi selesai tetap terlihat.
- **Kartu:** latar surface, border 1 dan radius 8. Sela antarkartu statistik atau skor 16. Kartu soal memiliki padding 24; pada desktop 1360 panelnya 879 + gutter 24 + 377. Opsi radio minimum 56 dengan sela 8, seluruh baris dapat dipilih. Slot gambar tidak mengambil ruang jika kosong.
- **Navigasi nomor:** 10 kolom × 11 baris di desktop, sel 28 × 28 dan sela 4. Centang berarti dijawab; tanda tanya berarti ragu-ragu; outline biru menandai soal aktif tanpa menutupi status dasar. Nama aksesibel memuat nomor dan status. Lompatan tidak membuang pilihan.
- **Form dan kamera:** pada mobile 390, viewfinder 358 × 224 dengan crop guide putih; pertahankan rasionya saat lebar berubah. Aksi ambil atau ulang berada di luar gambar. Form selebar 358 dengan padding 16 dan sela 12; input satu baris umumnya 48 dan boleh tumbuh. Sediakan label permanen, galat dekat bidang, serta opsi unggah/input manual jika izin kamera ditolak. Jangan buang koreksi saat OCR atau penyimpanan gagal.

### Perilaku responsif

Pola berikut adalah panduan implementasi, bukan layar tambahan yang sudah digambar.

| **Viewport** | **Perilaku** |
|---|---|
| Laptop 1280–1440 | Margin 40; statistik dashboard empat kolom; tabel penuh; CAT split 70/30 setelah gutter 24; tiga kartu skor dan perbandingan jawaban dua kolom. Pemindai tetap satu kolom dan dipusatkan jika dibuka di desktop. |
| Transisi 1024–1279 | Margin 24. Pertahankan dua panel CAT hanya jika grid muat; jika tidak, turunkan panel nomor. Izinkan tombol membungkus. |
| Di bawah 1024 | CAT satu kolom dengan akses Navigasi Soal di dekat kartu. Pertahankan urutan header/timer, soal dan opsi, lalu aksi. |
| HP 375–412 | Margin 16; form pemindai satu kolom, tombol simpan selebar form, target sentuh minimal 44 × 44. Dashboard menumpuk CTA dan dapat memakai statistik 2 × 2. Hasil menumpuk skor serta perbandingan jawaban. Batasi gulir horizontal pada tabel, bukan halaman. Grid CAT hingga 6 kolom dengan target 44 × 44; header dapat menjadi dua baris agar timer dan tombol tetap utuh. |

## Component Specifications (Tambahan)

| Komponen | Spesifikasi |
|---|---|
| PIN Input | Min. 48px, radius 6px, `letter-spacing: 0.15em` saat terisi (font JetBrains Mono untuk karakter PIN), placeholder Inter Regular 14/20; fokus ring 2px `#1E40AF`. |
| Stat Progress Bar | Tinggi 4px, radius 2px, latar `#F1F5F9`, isi `#1E40AF` (atau `#166534` saat memenuhi syarat minimal 1 paket). Tanpa transisi atau maksimal 80ms linear. |
| Status Pill | Tinggi 28px, padding horizontal 10px, radius 999px, border 1px `#E2E8F0`, latar `#FFFFFF`, titik indikator 6px `#166534` + teks 12/16 Semi Bold `#0F172A`. |
| Empty State Box | Latar `#F8F9FA`, border `1px dashed #CBD5E1`, radius 6px, padding vertikal 32px, teks rata tengah 14/20 `#475569`. |

## Layout Blueprint (Diperbarui)

### 0. Halaman Masuk (PIN Akses) — Desktop & Mobile

Latar `#F8F9FA` dengan pola titik halus opsional (atau polos `#F8F9FA`). Satu kartu terpusat (`max-width: 440px`, latar `#FFFFFF`, border `1px solid #E2E8F0`, radius 8px, *top accent* `3px solid #1E40AF`).

- **Header Kartu (padding 28px 28px 20px, border-bottom `1px solid #E2E8F0`):**
  - Badge `SKD LOCAL PREP` (11/16 Semi Bold, uppercase, `letter-spacing: 0.08em`, titik 6px `#1E40AF`, latar `#EFF6FF`, border `1px solid #BFDBFE`, radius 4px).
  - Judul: **Masuk ke SKD Local Prep** (24/32 Bold `#0F172A`).
  - Subjudul: *Akses cepat ke tryout CAT SKD, bank soal, dan pemindai buku dari perangkat Anda.* (14/20 Regular `#475569`).
- **Body Kartu (padding 24px 28px):**
  - Label permanen: **PIN Akses** (14/20 Semi Bold `#0F172A`).
  - Input PIN (`height: 48px`, placeholder: *Masukkan PIN*).
  - Tombol Primary lebar penuh (`height: 48px`, latar `#1E40AF`, teks `#FFFFFF`): **Masuk**.
- **Footer Kartu (latar `#F8F9FA`, border-top `1px solid #E2E8F0`, padding 16px 28px, radius bawah 8px):**
  - Teks informasi (12/16 Regular `#475569`): *Untuk pemindaian kamera dari ponsel, gunakan origin aman atau HTTPS lokal.*

### 1. Dashboard Ringkas — Desktop (Diperbarui)

- **Top Bar (tinggi 68px, latar `#FFFFFF`, border-bottom `1px solid #E2E8F0`, inset 40px):**
  - Kiri: Brand **SKD Local Prep** (16/24 Bold `#0F172A`) + navigasi **Ringkasan**, **Bank Soal**, **Riwayat**. Item aktif memakai teks `#1E40AF` dan garis bawah 2px `#1E40AF` menempel di tepi bawah header.
  - Kanan: Status Pill **Database Lokal Aktif** + pemisah vertikal `1px × 20px` `#E2E8F0` + tombol sekunder **Keluar** (min. 36px desktop / 44px mobile).
- **Hero & Aksi Utama (padding atas 32px, bawah 24px, flex space-between):**
  - Kiri: Judul **Ringkasan** (32/40 Bold `#0F172A`) dan subjudul *Kelola bank soal pribadi, mulai tryout CAT SKD, dan pantau progres kelulusan.* (14/20 Regular `#475569`).
  - Kanan: Dua tombol sejajar (sela 12px): Primary **Mulai Tryout Baru** dan Secondary **Scan Soal dari Buku** (ikon garis tipis 16px opsional di kiri teks).
- **Grid 4 Kartu Statistik (4 kolom setara, gutter 16px):**
  - Setiap kartu: latar `#FFFFFF`, border `1px solid #E2E8F0`, radius 8px, padding 20px.
  - Label kategori uppercase 12/16 Semi Bold `#475569` (`letter-spacing: 0.04em`), angka 32/40 Bold `#0F172A` (`tabular-nums`), dan metadata 12/16 Regular `#475569`.
  - Kartu 1: **TOTAL SOAL TWK** · `30` · *Minimal 30 untuk 1 paket* + *Stat Progress Bar* (penuh/hijau jika ≥ 30).
  - Kartu 2: **TOTAL SOAL TIU** · `35` · *Minimal 35 untuk 1 paket* + *Stat Progress Bar* (penuh/hijau jika ≥ 35).
  - Kartu 3: **TOTAL SOAL TKP** · `45` · *Minimal 45 untuk 1 paket* + *Stat Progress Bar* (penuh/hijau jika ≥ 45).
  - Kartu 4: **RATA-RATA SKOR** · `0` · *Belum ada sesi selesai* (tanpa progress bar, atau garis netral `#E2E8F0`).
- **Kartu Riwayat Tryout (margin-top 24px, latar `#FFFFFF`, border `1px solid #E2E8F0`, radius 8px):**
  - Header kartu (padding 16px 20px, border-bottom `1px solid #E2E8F0`, flex space-between): Judul **Riwayat Tryout** (18/24 Semi Bold `#0F172A`) dan tautan **Lihat semua** (14/20 Semi Bold `#1E40AF`).
  - Isi kartu (padding 20px):
    - Jika kosong: *Empty State Box* berisi teks *Belum ada riwayat tryout. Mulai sesi pertama untuk mencatat hasil dan kelulusan.*
    - Jika terisi: Tabel riwayat paket dengan kolom Tanggal, Paket, Skor TWK/TIU/TKP, Total, dan badge **Lulus** / **Tidak Lulus**.

## Acuan Teknis Implementasi (Tambahan Baris Tabel)

| **Layar** | **Ukuran acuan** | **Fungsi area utama** |
|---|---|---|
| Halaman Masuk (PIN) | 1360 × 768 (Desktop) / 390 × 844 (Mobile) | Kartu otentikasi terpusat (max-width 440px); badge aplikasi, input PIN akses, tombol Masuk, dan catatan HTTPS lokal untuk kamera. |