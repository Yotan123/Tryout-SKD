# SKD Local Prep — Design System (Supabase + Vercel Edition)

Sistem desain untuk aplikasi web latihan **Tryout CAT SKD CPNS (TWK, TIU, TKP)** dengan pembagian peran **Peserta Tryout** (riwayat terisolasi per akun) dan **Admin** (pemindaian soal buku & manajemen bank soal), berjalan di **Next.js + Vercel** dengan **Supabase (PostgreSQL + Storage)**. Seluruh angka contoh pada spesifikasi bersifat ilustratif.

---

## 1. Design Principles (Two-Tier Visual System)

Aplikasi dibagi menjadi dua lapisan visual agar antarmuka terasa modern saat navigasi, namun tetap steril dan nyaman dibaca saat ujian berlangsung:

- **Tier 1 — Workspace Modern & Presisi (`/`, `/login`, `/dashboard`, `/admin`, `/bank-soal`, `/riwayat`):**
  Mengusung gaya *Swiss Editorial / Modern SaaS Light*. Gunakan kedalaman berlapis (*subtle micro-shadows*), panel kontras tinggi *dark-slate* (`#0F172A`) sebagai jangkar visual pada Hero & Showcase Login, ikon garis tipis (Lucide/Tabler, `stroke-width: 1.75`), *architectural grid/dot texture* sangat halus, serta transisi cepat `150ms cubic-bezier(0.2, 0, 0, 1)` pada hover dan fokus.
- **Tier 2 — Baca Seperti di Kertas (`/tryout`, `/hasil/[id]`):**
  Khusus layar simulasi ujian CAT dan pembahasan soal, terapkan mode bebas distraksi: Light Mode putih bersih, border `1px`, tanpa bayangan, tanpa gradien, dan tanpa animasi dekoratif (`transition: none` atau maksimal `80ms linear`).
- **Status Jelas & Aksesibel:**
  Warna status selalu didampingi label teks atau simbol/ikon. Gunakan fokus keyboard `2px` (`+ soft ring 4px` di Tier 1) dan target sentuh minimal `44×44px`.
- **Copywriting Terkunci & Konsisten:**
  Pertahankan redaksi baku aplikasi pada judul, subjudul, label metrik, tombol aksi, dan pesan *empty state* tanpa menambahkan teks pemasaran berlebih.
- **Tahan Galat & Dapat Dikoreksi:**
  Jaga draf OCR, progres ujian, serta sesi autentikasi agar tidak hilang saat jaringan terganggu. Sediakan unggah foto, input manual, dan dukungan tautan gambar Google Drive (`/api/image-proxy`) jika kamera gagal atau izin ditolak. Ponsel memerlukan origin aman (HTTPS) untuk akses kamera.

---

## 2. Color Palette — Hex & Token

| Token | Hex / Value | Fungsi |
|---|---|---|
| `background` | `#F8FAFC` | Latar utama Workspace (Tier 1) |
| `background-exam` | `#F8F9FA` | Latar utama Simulasi CAT & Pembahasan (Tier 2) |
| `surface` | `#FFFFFF` | Permukaan kartu, navbar, form, dan teks CTA gelap |
| `surface-muted` | `#F1F5F9` | Latar segmented nav, badge netral, header tabel |
| `surface-dark` | `#0F172A` | Panel showcase Login & Hero Command Banner |
| `surface-dark-subtle` | `#1E293B` | Elemen sekunder di atas permukaan gelap |
| `border` | `#E2E8F0` | Garis kartu `1px` dan pemisah |
| `border-strong` | `#CBD5E1` | Garis hover, border dashed, dan batas kontrol |
| `border-control` | `#64748B` | Batas kontrol kontras tinggi pada layar ujian (Tier 2) |
| `text-primary` | `#0F172A` | Judul utama, angka metrik, dan isi soal |
| `text-secondary` | `#475569` | Subjudul, deskripsi, dan metadata |
| `text-on-dark` | `#F8FAFC` | Teks utama di atas `surface-dark` |
| `text-on-dark-muted` | `#94A3B8` | Subjudul dan catatan di atas `surface-dark` |
| `primary` | `#1D4ED8` | CTA utama, fokus, tautan aktif, nomor soal aktif |
| `primary-hover` | `#1E40AF` | Status hover CTA utama |
| `primary-soft` | `#EFF6FF` | Latar badge aktif dan opsi radio dipilih |
| `accent-twk` | `#2563EB` | Aksen ikon & progress bar kategori TWK (Biru) |
| `accent-tiu` | `#7C3AED` | Aksen ikon & progress bar kategori TIU (Violet) |
| `accent-tkp` | `#0D9488` | Aksen ikon & progress bar kategori TKP (Teal) |
| `accent-admin` | `#0F172A` | Penanda peran Admin & kontrol manajemen |
| `success-bg / success-text` | `#DCFCE7 / #166534` | Dijawab, benar, lulus, koneksi database aktif |
| `warning-bg / warning-text` | `#FEF3C7 / #92400E` | Ragu-ragu, peringatan kuota soal belum cukup |
| `error-bg / error-text` | `#FEE2E2 / #991B1B` | Salah, tidak lulus, galat form/hapus |
| `neutral-bg / neutral-text` | `#F1F5F9 / #475569` | Belum dijawab, status nonaktif |

---

## 3. Elevation, Surface Texture & Motion

- **Tier 1 (Workspace):**
  - `shadow-sm` (Kartu standar): `0 1px 2px rgba(15, 23, 42, 0.04), 0 1px 3px rgba(15, 23, 42, 0.03)`
  - `shadow-md` (Kartu hover): `0 8px 20px -6px rgba(15, 23, 42, 0.08), 0 2px 6px -2px rgba(15, 23, 42, 0.04)`
  - `shadow-cta` (Tombol Primary): `0 1px 2px rgba(15, 23, 42, 0.12), 0 6px 16px -4px rgba(29, 78, 216, 0.35)`
  - `grid-texture-dark`: Kisi tipis `24px × 24px` (`rgba(255, 255, 255, 0.04)`) + bias radial halus di sudut atas (`rgba(37, 99, 235, 0.22)`) khusus untuk panel `surface-dark`.
  - `dot-texture-light`: Pola titik tipis (`rgba(15, 23, 42, 0.04)`, jarak `16px`) khusus untuk *Crafted Empty State* dan latar Halaman Awal (`/`).
  - Transisi: `150ms cubic-bezier(0.2, 0, 0, 1)` untuk warna, border, bayangan, dan mikro-translasi (`translateY(-1px)`).
- **Tier 2 (Simulasi CAT & Pembahasan):**
  - Tanpa bayangan (`box-shadow: none`), tanpa tekstur latar, tanpa gradien.
  - Transisi: `none` atau maksimal `80ms linear`.

---

## 4. Typography Scale

- **Font Utama:** `Inter` (`font-feature-settings: "cv02", "cv03", "cv04", "cv11"`).
- **Angka & Skor:** Wajib gunakan `font-variant-numeric: tabular-nums` pada seluruh metrik, skor, nomor urut, dan tabel.
- **Font Monospace:** `JetBrains Mono` Medium `500` untuk timer CAT (`22/28`, format `JJ:MM:DD`), kode paket, dan input sensitif/token.

| Peran Tipografi | Ukuran / Line-Height | Ketebalan | Tracking / Catatan |
|---|---|---|---|
| Judul Halaman / Hero (Desktop) | `32/40` (`36/44` pada Showcase Login) | Bold `700` | `-0.03em` |
| Judul Halaman (Mobile) | `24/32` | Bold `700` | `-0.025em` |
| Angka Kartu Statistik & Skor | `32/40` (`36/40` pada Bento Card) | Bold `700` | `-0.03em`, `tabular-nums` |
| Judul Bagian / Header Kartu | `18/26` – `20/28` | Semi Bold `600` | `-0.015em` |
| Teks Soal CAT (Desktop / Mobile) | `18/28,8` / `16/25,6` | Regular `400` | Jarak baca lega |
| Isi UI, Label & Tombol | `14/20` | Regular `400` / Semi Bold `600` | — |
| Input Formulir Mobile | `16/24` | Regular `400` | Mencegah auto-zoom iOS |
| Metadata, Overline & Nomor Grid | `12/16` | Semi Bold `600` | Overline: uppercase `+0.06em` |

---

## 5. Spacing, Radius & Grid System

- **Skala Spasi:** `4, 8, 12, 16, 20, 24, 32, 40, 48px`.
- **Border Radius:**
  - Tier 1 (Workspace): Kontrol & tombol `10px`, kartu bento/tabel `12px`, Hero Command Banner `14px`, badge/pill `999px`.
  - Tier 2 (Ujian CAT & Scanner): Kontrol & input `6px`, kartu soal & panel grid `8px`.
- **Grid Desktop (`1280–1440px`):** 12 kolom, kontainer Workspace maks. `1280px` (atau `1360px` pada layar CAT), margin horizontal `32–40px`, gutter `16–24px`.
- **Grid Mobile (`375–412px`):** 4 kolom, margin `16px`, gutter `12px`; alur pemindai kamera dan autentikasi selalu satu kolom.

---

## 6. Component Specifications

### Komponen Workspace (Tier 1)

| Komponen | Spesifikasi |
|---|---|
| **Brand Lockup** | Ikon kotak `32×32px` radius `8px` (latar `#0F172A` atau `#1D4ED8`, simbol geometris putih) + teks **SKD Local Prep** `15px` Bold `tracking -0.02em`. |
| **Segmented Nav** | Kontainer pill `#F1F5F9`, padding `4px`, radius `10px`. Item aktif: latar `#FFFFFF`, `shadow-sm`, teks `#0F172A` Semi Bold (`height: 36px`, padding `0 14px`, radius `7px`). Nonaktif: `#475569`. |
| **Status / Role Pill** | Tinggi `32px`, padding `0 12px`, radius `999px`, latar `#FFFFFF`, border `1px solid #E2E8F0`. Titik indikator `8px` (`#16A34A` dengan halo `0 0 0 3px rgba(22,163,74,0.18)`) + teks `12/16` Semi Bold `#0F172A` (mis. `Database Aktif` / nama akun / `Mode Admin`). |
| **Bento Stat Card** | Latar `#FFFFFF`, border `1px solid #E2E8F0`, radius `12px`, padding `20px 22px`, `shadow-sm`. Hover: `translateY(-1px)`, border `#CBD5E1`, `shadow-md`. Dilengkapi **Icon Badge** `34×34px` radius `8px` di sudut kanan atas sejajar label overline. |
| **Stat Progress Bar** | Tinggi `6px`, radius `999px`, latar `#F1F5F9`, isi warna aksen kategori (`accent-twk/tiu/tkp`, berubah `#16A34A` saat memenuhi syarat minimal 1 paket). |
| **Auth Tab Switcher** | Segmented control lebar penuh (`Peserta` · `Admin` dan sub-toggle `Masuk` · `Daftar` khusus Peserta), tinggi `44px`, latar `#F1F5F9`, item aktif `#FFFFFF` + `shadow-sm`. |
| **Workspace Input** | Tinggi `48–52px`, radius `10px`, border `1.5px solid #CBD5E1`, label permanen di atas input, ikon kiri opsional `18px`, toggle visibilitas untuk kata sandi. Fokus: border `#1D4ED8` + ring `0 0 0 4px rgba(29,78,216,0.14)`. Galat: border `#991B1B` + pesan tepat di bawah input. |
| **Primary / Secondary Button** | Tinggi `44px` (Dashboard/Toolbar) atau `52px` (Login/Landing), radius `10px`, ikon `16px` di kiri teks. Primary: `#1D4ED8` + `shadow-cta` (atau `#FFFFFF` teks `#0F172A` di atas Hero gelap). Secondary: border `1px solid #E2E8F0` (atau kaca gelap `rgba(255,255,255,0.08)` border `rgba(255,255,255,0.18)` di atas Hero gelap). |
| **Crafted Empty State** | Latar `#F8FAFC` dengan `dot-texture-light`, border `1px dashed #CBD5E1`, radius `10px`, padding `48px 24px`. Berisi *icon medallion* `48×48px` (`#FFFFFF`, border `#E2E8F0`, `shadow-sm`) di atas teks rata tengah maks. lebar `380px`. |
| **Data Table** | Header latar `#F8FAFC` (uppercase `11px` Semi Bold `#64748B`), baris tinggi min. `52px`, pemisah `1px solid #F1F5F9`, hover baris `#F8FAFC`, angka `tabular-nums`, badge status pil (`Lulus` / `Tidak Lulus` / kategori `TWK` `TIU` `TKP`). |

### Komponen Ujian CAT & Pemindai (Tier 2)

| Komponen | Spesifikasi |
|---|---|
| **Button (Exam)** | Min. `44px`, radius `6px`, primary dan secondary datar tanpa bayangan; status fokus, nonaktif, sibuk. |
| **Input (Scanner)** | Min. `44–48px`, boleh tumbuh (textarea), label permanen, radius `6px`, fokus ring `2px`, pesan galat dekat bidang. |
| **Radio Option** | Min. `56px`, sela `8px`, seluruh baris dapat diklik; dipilih dengan latar `#EFF6FF`, border `#1D4ED8`, dan indikator lingkaran terisi. |
| **Question Grid** | `10×11` (110 nomor) di desktop, sel `28×28px`, sela `4px`. Status: kosong (`neutral`), dijawab (`success` + centang), ragu-ragu (`warning` + tanda tanya), aktif (outline `2px #1D4ED8` terpisah tanpa menutupi status dasar). |
| **Camera Frame** | Acuan mobile `358×224px` (rasio terjaga saat lebar berubah); panduan crop kontras tinggi putih; status siap, pratinjau, OCR berjalan, izin ditolak, dan gagal. |

---

## 7. Layout Blueprint (Lengkap per Rute)

### 7.1 Halaman Awal (`/`) — Entry Gateway Bebas Distraksi

Latar `#F8FAFC` dengan `dot-texture-light` sangat tipis, terpusat vertikal dan horizontal (`min-height: 100vh`, kontainer maks. `880px`, padding `32px 20px`).

- **Header Ringkas:** Badge `SKD LOCAL PREP` + judul **SKD Local Prep** (`36/44` Bold `#0F172A`) + deskripsi singkat satu kalimat mengenai tryout CAT SKD CPNS (TWK, TIU, TKP) dan pengelolaan bank soal.
- **Dua Kartu Aksi Utama (Grid 2 kolom sejajar, gutter `20px`; menumpuk di mobile):**
  1. **Kartu Utama (Dark Slate `#0F172A` dengan `grid-texture-dark`):**
     - Ikon play/dokumen dalam badge transparan, judul peran **Peserta Tryout**, deskripsi singkat latihan CAT & riwayat skor pribadi.
     - Tombol kontras tinggi (`#FFFFFF`, teks `#0F172A`): **Mulai Tryout** → mengarah ke `/login`.
  2. **Kartu Sekunder (Surface `#FFFFFF`, border `1px solid #E2E8F0`, `shadow-sm`):**
     - Ikon kamera/scan dalam badge `#EFF6FF`, judul peran **Admin & Bank Soal**, deskripsi singkat pindai soal buku & kelola database soal.
     - Tombol Secondary/Primary outline: **Scan Soal dari Buku** → mengarah ke `/admin` (otomatis ke `/login?role=admin` jika belum autentikasi).

### 7.2 Halaman Masuk & Daftar (`/login` & `/login?role=admin`) — Split-Screen Asymmetric

- **Struktur Desktop (≥ 1024px):** Grid penuh `min-height: 100vh`, terbagi **Panel Kiri 46%** (`surface-dark`) dan **Panel Kanan 54%** (`surface`).
  - **Panel Kiri — Brand & Context Showcase (`#0F172A` + `grid-texture-dark`):**
    - Padding `48px`, `flex-direction: column`, `justify-content: space-between`.
    - **Atas:** Badge pill `SKD LOCAL PREP` (`rgba(37,99,235,0.16)`, border `rgba(96,165,250,0.28)`, teks `#93C5FD`, titik `#3B82F6`).
    - **Tengah:**
      - Judul: **Masuk ke SKD Local Prep** (`36/44` Bold `#FFFFFF`, `tracking -0.03em`).
      - Subjudul: *Akses cepat ke tryout CAT SKD, bank soal, dan pemindai buku dari perangkat Anda.* (`15/24` Regular `#94A3B8`, maks. `400px`).
      - **Visual Craft Non-Teks:** Mini-wireframe grid nomor CAT abstrak (`5×3` sel dengan 2 sel hijau, 1 kuning, 1 outline biru) berbingkai `1px solid rgba(255,255,255,0.08)` sebagai identitas visual tanpa menambah teks.
    - **Bawah:** Kotak informasi tipis (`rgba(255,255,255,0.04)`, border `rgba(255,255,255,0.1)`, radius `10px`, padding `14px 16px`, ikon kamera `#94A3B8`) berisi: *Untuk pemindaian kamera dari ponsel, gunakan origin aman atau HTTPS lokal.*
  - **Panel Kanan — Clean Auth Surface (`#FFFFFF`):**
    - Terpusat vertikal & horizontal, kontainer form `max-width: 400px`, lebar `100%`.
    - **Auth Tab Switcher:** Tab **Peserta** (`/login`) dan **Admin** (`/login?role=admin`).
    - **Mode Peserta:** Toggle ringan **Masuk** / **Daftar Akun**, input **Username** (atau Email) & **Kata Sandi** (plus konfirmasi saat daftar), tombol Primary lebar penuh **Masuk** / **Daftar & Mulai**.
    - **Mode Admin:** Input **Username Admin** & **Kata Sandi Admin**, tombol Primary lebar penuh **Masuk** (atau form buat Admin pertama jika env `ADMIN_USERNAME`/`ADMIN_PASSWORD` belum diset).
    - Tautan halus kembali ke `/` di bawah tombol utama.
- **Struktur Mobile (< 1024px):** Satu kolom. Header gelap ringkas di atas (`padding: 28px 20px`) berisi badge, judul, dan subjudul; area form putih di tengah (`padding: 28px 20px`); kotak catatan HTTPS kamera di bawah berlatar `#F8FAFC`.

### 7.3 Dashboard Ringkas Peserta (`/dashboard`) — Modern Bento Workspace

Kontainer `max-width: 1280px` terpusat di atas `#F8FAFC`, padding horizontal `32px` desktop / `16px` mobile. Menampilkan data bank soal aktif serta riwayat skor terisolasi milik akun peserta yang masuk.

- **Top Navigation Bar (tinggi `68px`, `position: sticky`, latar `rgba(255,255,255,0.92)`, `backdrop-filter: blur(8px)`, border bawah `1px solid #E2E8F0`):**
  - **Kiri:** **Brand Lockup** (`SKD Local Prep`).
  - **Tengah:** **Segmented Nav** berisi **Ringkasan** (aktif) dan **Riwayat**.
  - **Kanan:** **Status Pill** (menampilkan status database / nama peserta aktif) + tombol **Keluar** (outline halus + ikon *log-out* `15px`).
- **Row 1 — Hero Command Banner (margin-top `28px`, radius `14px`, latar `#0F172A` + `grid-texture-dark`, padding `28px 32px`):**
  - **Kiri:** Judul **Ringkasan** (`30/36` Bold `#FFFFFF`) + subjudul *Kelola bank soal pribadi, mulai tryout CAT SKD, dan pantau progres kelulusan.* (`14/22` Regular `#CBD5E1`).
  - **Kanan:** Tombol Primary kontras tinggi (`#FFFFFF`, teks `#0F172A`, ikon *Play* `16px`): **Mulai Tryout Baru**.
- **Row 2 — Bento Metric Grid (margin-top `20px`, 4 kolom setara, gutter `16px`):**
  - **Kartu 1:** `TOTAL SOAL TWK` + icon badge biru (`#EFF6FF`/`#2563EB`) · angka `30` · *Minimal 30 untuk 1 paket* · *Stat Progress Bar*.
  - **Kartu 2:** `TOTAL SOAL TIU` + icon badge violet (`#F5F3FF`/`#7C3AED`) · angka `35` · *Minimal 35 untuk 1 paket* · *Stat Progress Bar*.
  - **Kartu 3:** `TOTAL SOAL TKP` + icon badge teal (`#F0FDFA`/`#0D9488`) · angka `45` · *Minimal 45 untuk 1 paket* · *Stat Progress Bar*.
  - **Kartu 4:** `RATA-RATA SKOR` + icon badge slate (`#F1F5F9`/`#0F172A`) · angka `0` · *Belum ada sesi selesai* · *top accent* `2px solid #0F172A` atau garis indikator netral `#E2E8F0`.
- **Row 3 — Kartu Riwayat Tryout (margin-top `20px`, `#FFFFFF`, border `1px solid #E2E8F0`, radius `12px`, `shadow-sm`):**
  - **Header Kartu (`18px 24px`, border-bottom `1px solid #F1F5F9`):** Ikon jam + **Riwayat Tryout** di kiri; tautan **Lihat semua** (`#1D4ED8` + panah kanan `14px`) menuju `/riwayat` di kanan.
  - **Body Kartu (`24px`):**
    - Kosong: **Crafted Empty State** dengan teks *Belum ada riwayat tryout. Mulai sesi pertama untuk mencatat hasil dan kelulusan.*
    - Terisi: **Data Table** (Tanggal, Paket, TWK, TIU, TKP, Total, Badge **Lulus** / **Tidak Lulus**, aksi buka `/hasil/[id]`).

### 7.4 Panel Admin (`/admin`) — Modern Bento Workspace

Menggunakan kerangka visual identik dengan Dashboard Peserta agar antarmuka terasa satu kesatuan, namun dengan navigasi dan aksi khusus pengelolaan bank soal.

- **Top Navigation Bar:** Brand Lockup (`SKD Local Prep`) + Segmented Nav (**Ringkasan**, **Bank Soal**, **Scan Soal**) + Status Pill (`Admin · Database Aktif`) + tombol **Keluar**.
- **Row 1 — Hero Command Banner (`#0F172A` + `grid-texture-dark`):**
  - Kiri: Judul **Ringkasan** (dengan badge kecil `ADMIN`) + subjudul pengelolaan bank soal dan pemindaian buku.
  - Kanan: Dua tombol berdampingan (sela `12px`):
    - Primary kontras tinggi (`#FFFFFF`, teks `#0F172A`, ikon *Camera/ScanLine*): **Scan Soal dari Buku** (`/scan`).
    - Secondary kaca gelap (ikon *Database/Folder*): **Kelola Bank Soal** (`/bank-soal`).
- **Row 2 — Bento Metric Grid (4 kolom):** `TOTAL SOAL TWK`, `TOTAL SOAL TIU`, `TOTAL SOAL TKP` (lengkap dengan progress bar syarat minimal 30/35/45), dan kartu ke-4 menampilkan **TOTAL BANK SOAL** (atau kesiapan paket penuh).
- **Row 3 — Panel Akses Cepat & Status Penyimpanan:** Ringkasan soal terbaru yang ditambahkan serta pintasan **Ekspor/Impor CSV & JSON** menuju `/bank-soal`.

### 7.5 Manajemen Bank Soal (`/bank-soal` — Admin)

- **Toolbar Kontrol (di dalam kartu filter `#FFFFFF`, radius `12px`, padding `16px 20px`):**
  - Input pencarian soal, dropdown filter kategori (`Semua`, `TWK`, `TIU`, `TKP`), dan grup tombol kanan: **Impor CSV/JSON**, **Ekspor CSV/JSON**, serta CTA **Scan Soal dari Buku**.
- **Daftar / Tabel Bank Soal:**
  - Menampilkan kategori (badge warna TWK/TIU/TKP), cuplikan teks soal, indikator lampiran gambar (mendukung file Supabase Storage `skd-uploads` dan tautan Google Drive melalui `/api/image-proxy` dengan *thumbnail preview* aman), kunci jawaban / bobot TKP, status ketersediaan pembahasan, serta tombol aksi **Edit** dan **Hapus** (wajib dialog konfirmasi sebelum menghapus).

### 7.6 Pemindai Kamera & Input Soal (`/scan` — Mobile-First Admin)

Dirancang satu kolom (dipusatkan maks. lebar `440px` bila dibuka di desktop) agar optimal digunakan langsung dari ponsel saat memfoto buku cetak.

- **Header (`56px`, inset `16px`):** Tombol kembali ke `/admin` + judul **Scan Soal dari Buku**.
- **Mode Switcher:** Segmented control dua mode: **Foto Soal & Opsi** dan **Foto Pembahasan**.
- **Viewfinder & Kontrol Kamera:** Frame `358×224px` (rasio terjaga) dengan *crop guide* putih kontras tinggi. Tombol **Ambil Foto** / **Foto Ulang** berada di luar area gambar. Sediakan fallback jelas **Unggah Foto dari Galeri** dan **Input Manual / Tautan Gambar Google Drive** bila izin kamera ditolak atau origin bukan HTTPS.
- **Form Koreksi OCR (tepat di bawah pratinjau, padding `16px`, sela `12px`):**
  - Dropdown kategori (`TWK`, `TIU`, `TKP`), textarea soal, input opsional gambar/tautan Drive dengan pratinjau via `/api/image-proxy`, opsi A–E, pemilih kunci jawaban (untuk TWK/TIU) atau bobot `1–5` per opsi (untuk TKP), textarea pembahasan, dan tombol Primary selebar form **Simpan ke Database**.
  - **Perlindungan Draf:** Pertahankan seluruh isi form di *local draft* bila OCR atau penyimpanan ke Supabase gagal.

### 7.7 Simulasi Tryout CAT (`/tryout` — Tier 2 Paper Mode)

Bebas bayangan, bebas gradien, fokus 100% pada keterbacaan soal.

- **Top Bar Tetap (`92px`, inset `40px`, latar `#FFFFFF`, border bawah `1px solid #E2E8F0`):**
  - Kiri: Judul paket + badge kategori aktif (`TWK` / `TIU` / `TKP`).
  - Kanan: Timer `JetBrains Mono` (`22/28` Medium, format `JJ:MM:DD`) + tombol **Selesai Ujian** (selalu terlihat saat halaman digulir).
- **Area Konten Desktop (`1360px` → `879px` kiri + gutter `24px` + `377px` kanan, rasio 70/30):**
  - **Panel Kiri — Kartu Soal (`padding: 24px`, border `1px`, radius `8px`):** Nomor soal, teks soal (`18/28,8`), slot gambar soal (otomatis hilang tanpa menyisakan ruang jika kosong; mendukung Supabase Storage & `/api/image-proxy`), 5 **Radio Option** (min. `56px`, sela `8px`), dan baris aksi bawah: **Sebelumnya**, **Tandai Ragu-ragu**, **Simpan & Lanjutkan**.
  - **Panel Kanan — Navigasi Nomor (`10×11`):** 110 sel (`28×28px`, sela `4px`) + legenda status (Dijawab, Ragu-ragu, Belum Dijawab, Aktif). Melompat nomor tidak membuang pilihan yang sedang dipilih.
- **Aturan Selesai:** Tampilkan dialog konfirmasi sebelum mengakhiri ujian; jika timer menyentuh `00:00:00`, simpan progres terakhir secara otomatis dan arahkan ke `/hasil/[id]`.

### 7.8 Riwayat (`/riwayat`) & Hasil Pembahasan (`/hasil/[id]` — Tier 2 Paper Mode)

- **Halaman Riwayat (`/riwayat`):** Menggunakan Top Bar Workspace Peserta dan kartu tabel penuh riwayat sesi milik akun yang sedang login (terisolasi per `user_id`), dengan filter status **Semua / Lulus / Tidak Lulus**.
- **Halaman Hasil & Pembahasan (`/hasil/[id]`):**
  - Header (`68px`, inset `40px`) dengan tombol kembali ke `/dashboard` atau `/riwayat` serta identitas waktu sesi.
  - **Ringkasan Kelulusan:** 3 kartu nilai vs ambang batas Passing Grade (**TWK vs PG 65**, **TIU vs PG 80**, **TKP vs PG 166**) + kartu **Total Skor** dan badge **Lulus** (jika semua ambang terpenuhi) atau **Tidak Lulus**.
  - **Ulasan Soal:** Filter kategori & status jawaban (Semua / Salah / Ragu / Kosong), perbandingan jawaban peserta vs kunci jawaban (TWK/TIU) atau rincian bobot `1–5` (TKP), serta kotak pembahasan. Jika pembahasan belum diisi di database, tampilkan status informatif *Pembahasan belum tersedia untuk soal ini.*

---

## 8. Acuan Teknis Implementasi

Ukuran berikut dalam CSS `px`. Tinggi acuan adalah proporsi rancangan, bukan batas tinggi konten.

| Layar / Rute | Tier Visual | Ukuran Acuan | Fungsi Area Utama |
|---|---|---|---|
| Halaman Awal (`/`) | Tier 1 | `1360 × 768` / `390 × 844` | Pemilihan jalur bebas distraksi: **Mulai Tryout** (Peserta) dan **Scan Soal dari Buku** (Admin). |
| Masuk & Daftar (`/login`) | Tier 1 | `1360 × 768` / `390 × 844` | Split-screen 46/54; tab Peserta (Masuk/Daftar) & Admin; catatan HTTPS kamera. |
| Dashboard Peserta (`/dashboard`) | Tier 1 | `1360 × 919` | Sticky header segmented nav; Dark Hero Command Banner; 4 Bento Stat Cards; tabel/empty state Riwayat Tryout pribadi. |
| Panel Admin (`/admin`) | Tier 1 | `1360 × 919` | Header admin; Dark Hero aksi Scan & Bank Soal; 4 Bento Stat Cards kesiapan bank soal. |
| Bank Soal (`/bank-soal`) | Tier 1 | `1360 × 960` | Pencarian, filter TWK/TIU/TKP, ekspor/impor CSV/JSON, pratinjau gambar proxy, edit & hapus berkonfirmasi. |
| Pemindai Kamera (`/scan`) | Tier 2 | `390 × 1551` | Header kembali; dua mode foto; viewfinder crop guide + fallback unggah/Drive; form koreksi OCR & simpan draf aman. |
| Simulasi CAT (`/tryout`) | Tier 2 | `1360 × 900` | Header paket, kategori, timer & selesai; kartu soal + 5 opsi radio; grid 10×11 dan legenda progres. |
| Hasil & Pembahasan (`/hasil/[id]`) | Tier 2 | `1360 × 1120` | Identitas sesi; 3 kartu nilai vs PG + Total Skor; filter ulasan, perbandingan jawaban, dan pembahasan. |

### Ketentuan Kunci Komponen & Ukuran

- **Header:** Workspace & Hasil `68px` (inset `32–40px`); Simulasi CAT `92px` (inset `40px`); Pemindai `56px` (inset `16px`).
- **Kartu & Panel:** Sela antarkartu statistik `16px`. Pada layar CAT `1360px`, panel kiri `879px` + gutter `24px` + panel kanan `377px`. Slot gambar tidak memakan ruang jika kosong.
- **Aksesibilitas Grid CAT:** Setiap tombol nomor memiliki `aria-label` lengkap berisi nomor dan status (contoh: `Soal 14, dijawab`, `Soal 22, ragu-ragu, aktif`).

---

## 9. Perilaku Responsif

| Viewport | Perilaku Implementasi |
|---|---|
| **Laptop (`1280–1440px`)** | Margin `32–40px`. Login tampil *split-screen* 46/54. Dashboard & Admin memakai Hero horizontal + grid statistik 4 kolom + tabel penuh. CAT split 70/30 setelah gutter `24px`. Hasil menampilkan 3 kartu PG sejajar + perbandingan dua kolom. Pemindai tetap satu kolom terpusat (`max-width: 440px`). |
| **Transisi (`1024–1279px`)** | Margin `24px`. Pertahankan dua panel CAT hanya jika grid `10×11` muat tanpa terpotong; jika tidak, turunkan panel navigasi ke bawah kartu soal. Izinkan tombol aksi Hero membungkus rapi. |
| **Tablet (`< 1024px`)** | Login beralih menjadi satu kolom (header gelap ringkas di atas, form putih di bawah). Navigasi top bar menyederhanakan padding atau berpindah ke drawer/tab bar rapi. CAT menjadi satu kolom dengan tombol akses **Navigasi Soal** di dekat kartu soal; urutan tetap: header/timer → soal & opsi → aksi. |
| **HP (`375–412px`)** | Margin `16px`, target sentuh seluruh tombol/tab minimal `44×44px`. Dashboard & Admin menumpuk tombol Hero secara vertikal dan memakai grid statistik `2×2` (atau `1×4` bila label panjang). Hasil menumpuk kartu skor dan perbandingan jawaban. Gulir horizontal dibatasi hanya pada kontainer tabel (`overflow-x: auto`), bukan halaman. Grid CAT hingga 6 kolom dengan target `44×44px`; header CAT dapat menjadi dua baris agar timer dan **Selesai Ujian** selalu utuh. Pemindai satu kolom dengan tombol **Simpan ke Database** selebar form. |