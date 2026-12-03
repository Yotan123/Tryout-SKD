# Product Requirements Document (PRD)
**Nama Produk:** SKD Local Prep (Aplikasi Tryout & Bank Soal SKD CPNS Lokal)  
**Versi:** 1.0  
**Target Pengguna:** Single-User / Pribadi (Akses Lokal via Browser & Perangkat Mobile dalam 1 Jaringan)  

---

## 1. Latar Belakang & Tujuan
Persiapan menghadapi Seleksi Kompetensi Dasar (SKD) CPNS membutuhkan latihan soal berulang dengan manajemen waktu yang ketat (TWK, TIU, TKP). Pengguna memiliki sumber belajar utama berupa **buku cetak latihan soal SKD CPNS**, namun ingin memindahkan soal-soal tersebut ke format digital agar dapat dikerjakan sebagai simulasi *tryout* berbasis komputer (CAT), dievaluasi otomatis, dan diulang kapan saja tanpa bergantung pada koneksi internet eksternal maupun biaya langganan platform berbayar.

### Tujuan Utama:
1. Menyediakan aplikasi simulasi CAT SKD ringan yang berjalan secara lokal (*localhost* / jaringan lokal).
2. Mempercepat digitalisasi soal dari buku fisik menggunakan fitur **Kamera + OCR (Optical Character Recognition)** sehingga foto soal, pilihan ganda (A–E), kunci jawaban, dan pembahasan langsung terurai dan masuk ke *database*.
3. Menyajikan antarmuka minimalis, bersih, bebas distraksi, dan tanpa animasi berat agar fokus penuh pada pengerjaan soal.

---

## 2. Arsitektur Teknis & Rekomendasi Stack (Ringan & Lokal)
Untuk menjaga performa tetap super ringan, mudah dijalankan di laptop/PC pribadi, serta tetap bisa diakses dari kamera HP melalui jaringan Wi-Fi lokal (LAN):

* **Frontend & Backend:** Next.js (App Router) atau Python (FastAPI/Flask) + HTML/Vanilla JS/Tailwind CSS.
* **Database Lokal:** **SQLite** (berupa 1 file tunggal `skd_database.db`, tidak perlu instalasi server database terpisah, sangat ringan, dan mudah di-*backup*).
* **Fitur Kamera & Pemindaian Teks (OCR):**
  * Menggunakan Web API `navigator.mediaDevices.getUserMedia` (mendukung kamera laptop maupun kamera belakang HP saat diakses via IP lokal).
  * **Mesin Ekstraksi Soal:**
    * *Opsi Offline Penuh:* **Tesseract.js / PaddleOCR** untuk membaca teks Indonesia + regex parser otomatis memisahkan stem soal, opsi `A.`–`E.`, kunci, dan pembahasan.
    * *Opsi Akurasi Tinggi (Opsional saat online):* **Gemini Flash API / Vision API** (mengubah foto halaman buku menjadi format JSON terstruktur dalam 1–2 detik, termasuk soal berpola/gambar TIU).
  * **Penyimpanan Gambar:** Jika soal memiliki gambar/grafik (misal tes figural TIU), potongan gambar disimpan ke folder lokal `/public/uploads/` dan path-nya dicatat di SQLite.

---

## 3. Ruang Lingkup Fitur (Functional Requirements)

### 3.1. Modul Input Soal via Kamera (Book-to-DB Scanner)
* **Akses Kamera & Unggah Foto:**
  * Tombol buka kamera langsung (mendukung pemilihan kamera belakang di ponsel) serta opsi unggah gambar dari galeri.
  * Fitur *crop* (potong gambar) sederhana sebelum diproses agar hanya area soal, pilihan ganda, dan pembahasan yang terbaca.
* **Dua Mode Pemindaian (Fleksibel sesuai tata letak buku):**
  * *Mode 1 (Satu Halaman Utuh):* Memfoto soal + pilihan ganda + kunci/pembahasan sekaligus jika letaknya berdekatan.
  * *Mode 2 (Dua Langkah / Terpisah):* Langkah 1 memfoto **Soal & Pilihan Ganda** (di halaman depan buku), Langkah 2 memfoto **Kunci & Pembahasan** (di halaman belakang buku), lalu sistem menggabungkannya menjadi 1 entri soal.
* **Pratinjau & Koreksi Cepat (Review Before Save):**
  * Hasil pembacaan OCR otomatis mengisi formulir: Kategori (`TWK` / `TIU` / `TKP`), Teks Soal, Opsi A, Opsi B, Opsi C, Opsi D, Opsi E, Kunci Jawaban (atau bobot skor 1–5 khusus TKP), dan Teks Pembahasan.
  * Pengguna dapat mengedit salah ketik (*typo*) hasil OCR sebelum menekan tombol **Simpan ke Database**.

### 3.2. Modul Manajemen Bank Soal
* Daftar seluruh soal yang tersimpan dengan filter berdasarkan kategori (`Semua`, `TWK`, `TIU`, `TKP`) dan status (`Sudah Pernah Dikerjakan`, `Belum Dikerjakan`, `Sering Salah`).
* Fitur pencarian kata kunci, edit soal, hapus soal, serta **Export/Import JSON/CSV** untuk cadangan data.

### 3.3. Modul Simulasi Tryout CAT SKD
* **Mode Paket Tryout:**
  * *Simulasi Penuh (Standard BKN):* 110 soal (30 TWK, 35 TIU, 45 TKP) dengan hitung mundur waktu **100 menit**.
  * *Latihan Fokus / Custom:* Pengguna memilih jumlah soal dan kategori tertentu (misal: 20 soal khusus TIU, 20 menit).
* **Antarmuka Pengerjaan (Mirip CAT BKN Minimalis):**
  * Area utama menampilkan nomor soal, kategori, teks/gambar soal, dan radio button pilihan A–E.
  * Sidebar navigasi nomor soal dengan indikator warna sederhana:
    * Abu-abu terang: Belum dijawab
    * Hijau lembut: Sudah dijawab
    * Kuning lembut: Ditandai ragu-ragu
  * Simpan jawaban otomatis (*auto-save* ke SQLite setiap klik opsi) sehingga aman jika halaman tidak sengaja ter-refresh.

### 3.4. Modul Penilaian & Pembahasan Otomatis
* **Kalkulasi Skor Standar SKD:**
  * **TWK & TIU:** Benar = `+5`, Salah = `0`, Kosong = `0`.
  * **TKP:** Skor bertingkat `1` sampai `5` per opsi, Kosong = `0`.
  * Evaluasi otomatis kelulusan *Passing Grade* (Nilai Ambang Batas: TWK ≥ 65, TIU ≥ 80, TKP ≥ 166).
* **Halaman Ulasan (Review):**
  * Menampilkan perbandingan jawaban pengguna vs. kunci jawaban, status lulus/tidak per subtes, serta langsung menampilkan **Pembahasan** yang dulu difoto dari buku.

---

## 4. Kebutuhan Non-Fungsional & Desain UI
* **Desain Minimalis & Ramah Mata:** Latar belakang putih gading/abu-abu sangat muda (`#F8F9FA`), permukaan kartu putih (`#FFFFFF`), teks gelap (`#1E293B`), dan satu warna aksen tenang (Biru Slate `#2563EB` atau Hijau Sage `#15803D`).
* **Tanpa Animasi Berlebihan:** Transisi instan (`0ms`–`100ms`), tanpa efek *bounce*, gradien mencolok, atau elemen dekoratif yang mengganggu konsentrasi membaca soal panjang.
* **Responsif Lintas Perangkat Lokal:** Nyaman dibuka di layar laptop (13–15 inci) untuk mengerjakan tryout, dan nyaman dibuka di layar HP (360–412px) saat digunakan untuk memfoto soal dari buku.

---

## 5. Struktur Database (SQLite Schema)

```sql
-- Tabel Utama Bank Soal
CREATE TABLE questions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    category TEXT NOT NULL CHECK(category IN ('TWK', 'TIU', 'TKP')),
    sub_topic TEXT,
    question_text TEXT NOT NULL,
    question_image_path TEXT,
    option_a TEXT NOT NULL,
    option_b TEXT NOT NULL,
    option_c TEXT NOT NULL,
    option_d TEXT NOT NULL,
    option_e TEXT NOT NULL,
    -- Untuk TWK/TIU diisi 'A'/'B'/'C'/'D'/'E'
    correct_answer TEXT, 
    -- Untuk TKP diisi format JSON bobot, misal: {"A":5,"B":3,"C":4,"D":2,"E":1}
    tkp_scores TEXT, 
    explanation_text TEXT,
    explanation_image_path TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Tabel Riwayat Sesi Tryout
CREATE TABLE tryout_sessions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    session_name TEXT NOT NULL,
    mode TEXT NOT NULL, -- 'FULL_SKD' atau 'CUSTOM'
    duration_seconds INTEGER NOT NULL,
    score_twk INTEGER DEFAULT 0,
    score_tiu INTEGER DEFAULT 0,
    score_tkp INTEGER DEFAULT 0,
    total_score INTEGER DEFAULT 0,
    is_passed BOOLEAN DEFAULT 0,
    completed_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Tabel Detail Jawaban per Sesi
CREATE TABLE session_answers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    session_id INTEGER NOT NULL,
    question_id INTEGER NOT NULL,
    user_answer TEXT,
    is_doubtful BOOLEAN DEFAULT 0,
    score_earned INTEGER DEFAULT 0,
    FOREIGN KEY (session_id) REFERENCES tryout_sessions(id),
    FOREIGN KEY (question_id) REFERENCES questions(id)
);
```

---

## 6. Alur Penggunaan (User Flow) Harian
1. Pengguna membuka aplikasi di HP melalui alamat lokal (misal `http://192.168.1.5:3000/scan`).
2. Pengguna memfoto halaman soal buku SKD -> memfoto bagian pembahasan -> mengecek hasil OCR -> klik **Simpan**.
3. Saat ingin latihan, pengguna membuka aplikasi di laptop (`http://localhost:3000`), memilih **Mulai Tryout**, mengerjakan soal dengan penghitung waktu, lalu membaca hasil skor dan pembahasan begitu selesai.