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
