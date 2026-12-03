import type { OptionKey, QuestionCategory, TkpScores } from "@/types/skd";

export interface SeedQuestion {
  category: QuestionCategory;
  sub_topic: string;
  question_text: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  option_e: string;
  correct_answer: OptionKey | null;
  tkp_scores: TkpScores | null;
  explanation_text: string;
}

export const STARTER_QUESTIONS: SeedQuestion[] = [
  // TWK (5 soal)
  {
    category: "TWK",
    sub_topic: "Pancasila & Ideologi",
    question_text:
      "Pancasila sebagai dasar negara mengandung nilai-nilai luhur yang menjadi pedoman penyelenggaraan pemerintahan. Ketika seorang aparatur sipil negara menolak gratifikasi demi menjaga keadilan pelayanan publik, sikap tersebut paling tepat mencerminkan pengamalan sila ke-...",
    option_a: "Ketuhanan Yang Maha Esa",
    option_b: "Kemanusiaan yang Adil dan Beradab",
    option_c: "Persatuan Indonesia",
    option_d: "Kerakyatan yang Dipimpin oleh Hikmat Kebijaksanaan dalam Permusyawaratan/Perwakilan",
    option_e: "Keadilan Sosial bagi Seluruh Rakyat Indonesia",
    correct_answer: "E",
    tkp_scores: null,
    explanation_text:
      "Menolak gratifikasi agar pelayanan publik tetap adil, merata, dan tidak memihak kepada pihak yang membayar merupakan wujud keadilan sosial dan integritas pelayanan publik sesuai Sila ke-5 Pancasila.",
  },
  {
    category: "TWK",
    sub_topic: "UUD 1945 & Konstitusi",
    question_text:
      "Berdasarkan UUD Negara Republik Indonesia Tahun 1945 setelah amandemen, lembaga negara yang berwenang memutus sengketa kewenangan lembaga negara yang kewenangannya diberikan oleh Undang-Undang Dasar adalah...",
    option_a: "Mahkamah Agung",
    option_b: "Mahkamah Konstitusi",
    option_c: "Majelis Permusyawaratan Rakyat",
    option_d: "Komisi Yudisial",
    option_e: "Dewan Perwakilan Rakyat",
    correct_answer: "B",
    tkp_scores: null,
    explanation_text:
      "Pasal 24C ayat (1) UUD 1945 menyatakan bahwa Mahkamah Konstitusi berwenang mengadili pada tingkat pertama dan terakhir yang putusannya bersifat final untuk menguji UU terhadap UUD, memutus sengketa kewenangan lembaga negara yang kewenangannya diberikan oleh UUD, memutus pembubaran parpol, dan memutus perselisihan hasil pemilu.",
  },
  {
    category: "TWK",
    sub_topic: "Nasionalisme & Sejarah",
    question_text:
      "Makna utama Sumpah Pemuda 28 Oktober 1928 bagi pembentukan karakter bangsa Indonesia adalah...",
    option_a: "Menghapuskan seluruh adat istiadat daerah agar seragam",
    option_b: "Menyatukan gerakan perjuangan yang sebelumnya bersifat kedaerahan menjadi satu kesatuan bangsa",
    option_c: "Menetapkan bentuk pemerintahan republik parlementer",
    option_d: "Mengakhiri seluruh bentuk perlawanan fisik terhadap penjajah",
    option_e: "Membentuk tentara kebangsaan yang dipimpin oleh pemerintah kolonial",
    correct_answer: "B",
    tkp_scores: null,
    explanation_text:
      "Sebelum 1928, perjuangan masih bersifat kedaerahan (Jong Java, Jong Sumatranen Bond, dll.). Sumpah Pemuda menegaskan satu tanah air, satu bangsa, dan bahasa persatuan bahasa Indonesia sehingga perjuangan bersifat nasional.",
  },
  {
    category: "TWK",
    sub_topic: "Integritas & Bela Negara",
    question_text:
      "Seorang pegawai instansi pemerintah tetap hadir tepat waktu, menyelesaikan laporan sesuai standar operasional prosedur, dan menjaga kerahasiaan dokumen negara meskipun atasannya tidak berada di kantor. Perilaku tersebut menunjukkan nilai utama...",
    option_a: "Oportunisme birokrasi",
    option_b: "Integritas dan tanggung jawab profesional",
    option_c: "Sentralisasi wewenang",
    option_d: "Loyalitas personal terhadap pimpinan",
    option_e: "Formalitas administratif",
    correct_answer: "B",
    tkp_scores: null,
    explanation_text:
      "Integritas adalah kesesuaian antara ucapan, aturan, dan tindakan yang tetap dijalankan secara konsisten baik ada pengawasan maupun tidak.",
  },
  {
    category: "TWK",
    sub_topic: "Bahasa Indonesia",
    question_text:
      "Manakah kalimat di bawah ini yang menggunakan ejaan bahasa Indonesia (EYD V) secara tepat?",
    option_a: "Para peserta ujian diminta membawa kartu peserta, pensil dan penghapus.",
    option_b: "Rapat koordinasi itu dilaksanakan di Ruang Garuda lantai 3 gedung utama.",
    option_c: "Seluruh pegawai diwajibkan untuk meng-upload dokumen ke sistem sebelum pukul 17.00 WIB.",
    option_d: "Pelayanan publik yang berkualitas harus dilakukan secara efektif dan efisien, sehingga masyarakat puas.",
    option_e: "Surat keputusan tersebut telah ditandatangani oleh Kepala Dinas pada hari Senin, 14 April 2025.",
    correct_answer: "E",
    tkp_scores: null,
    explanation_text:
      "Pilihan E tepat: kata majemuk berimbuhan 'ditandatangani' ditulis serangkai, penulisan hari dan tanggal menggunakan koma setelah nama hari, dan jabatan ditulis kapital saat diikuti nama/kedudukan yang merujuk spesifik pada struktur resmi. Pilihan A kurang koma Oxford/perincian sebelum 'dan' dalam konteks resmi atau lebih tepat tanda koma, C memakai kata asing tanpa huruf miring, D terdapat koma sebelum 'sehingga'.",
  },

  // TIU (5 soal)
  {
    category: "TIU",
    sub_topic: "Deret Angka",
    question_text: "Tentukan angka yang tepat untuk melengkapi deret berikut:\n4, 7, 12, 19, 28, ...",
    option_a: "36",
    option_b: "37",
    option_c: "38",
    option_d: "39",
    option_e: "41",
    correct_answer: "D",
    tkp_scores: null,
    explanation_text:
      "Selisih antar suku membentuk barisan bilangan ganjil berurutan: 7-4 = +3, 12-7 = +5, 19-12 = +7, 28-19 = +9. Maka selisih berikutnya adalah +11, sehingga 28 + 11 = 39.",
  },
  {
    category: "TIU",
    sub_topic: "Silogisme / Penalaran Logis",
    question_text:
      "Semua peserta yang lulus seleksi administrasi berhak mengikuti ujian SKD.\nSebagian pelamar formasi analis kebijakan tidak berhak mengikuti ujian SKD.\nKesimpulan yang paling tepat adalah...",
    option_a: "Semua pelamar formasi analis kebijakan lulus seleksi administrasi",
    option_b: "Sebagian pelamar formasi analis kebijakan tidak lulus seleksi administrasi",
    option_c: "Semua peserta yang mengikuti ujian SKD adalah pelamar analis kebijakan",
    option_d: "Tidak ada pelamar analis kebijakan yang mengikuti ujian SKD",
    option_e: "Sebagian peserta yang lulus seleksi administrasi tidak mengikuti ujian SKD",
    correct_answer: "B",
    tkp_scores: null,
    explanation_text:
      "Premis 1: Lulus administrasi -> Berhak ikut SKD (p -> q). Premis 2: Sebagian analis kebijakan tidak berhak ikut SKD (~q). Dengan modus tollens (~q -> ~p), maka sebagian pelamar formasi analis kebijakan tidak lulus seleksi administrasi.",
  },
  {
    category: "TIU",
    sub_topic: "Numerik Perbandingan Kuantitatif",
    question_text:
      "Sebuah proyek pengarsipan digital dapat diselesaikan oleh 12 orang dalam waktu 15 hari. Jika proyek tersebut harus selesai dalam waktu 10 hari, berapa tambahan pekerja yang dibutuhkan?",
    option_a: "4 orang",
    option_b: "6 orang",
    option_c: "8 orang",
    option_d: "12 orang",
    option_e: "18 orang",
    correct_answer: "B",
    tkp_scores: null,
    explanation_text:
      "Menggunakan perbandingan berbalik nilai: 12 × 15 = P × 10 -> P = 180 / 10 = 18 pekerja total. Karena yang ditanyakan adalah tambahan pekerja, maka 18 - 12 = 6 orang.",
  },
  {
    category: "TIU",
    sub_topic: "Analogi Verbal",
    question_text: "DOKTER : STETOSKOP = ... : ...",
    option_a: "Guru : Murid",
    option_b: "Arsitek : Cetak Biru",
    option_c: "Koki : Wajan",
    option_d: "Penulis : Penerbit",
    option_e: "Hakim : Pengadilan",
    correct_answer: "C",
    tkp_scores: null,
    explanation_text:
      "Hubungan kata adalah Profesi : Alat kerja fisik utama yang dipakai langsung saat bekerja. Dokter menggunakan stetoskop untuk bekerja; koki menggunakan wajan untuk memasak.",
  },
  {
    category: "TIU",
    sub_topic: "Aritmatika Sosial",
    question_text:
      "Harga sebuah buku latihan CPNS setelah mendapat diskon 20% adalah Rp96.000. Berapakah harga buku tersebut sebelum diskon?",
    option_a: "Rp110.000",
    option_b: "Rp115.200",
    option_c: "Rp116.000",
    option_d: "Rp120.000",
    option_e: "Rp124.000",
    correct_answer: "D",
    tkp_scores: null,
    explanation_text:
      "Harga setelah diskon 20% berarti 80% dari harga awal. Maka harga awal = Rp96.000 / 0,8 = Rp120.000.",
  },

  // TKP (5 soal)
  {
    category: "TKP",
    sub_topic: "Pelayanan Publik",
    question_text:
      "Saat Anda bertugas di loket pelayanan, seorang warga lanjut usia datang dengan berkas persyaratan yang kurang lengkap dan tampak kebingungan karena tidak terbiasa dengan formulir daring. Antrean di belakangnya cukup panjang. Tindakan yang paling tepat Anda lakukan adalah...",
    option_a: "Menyarankan warga tersebut pulang terlebih dahulu dan meminta bantuan keluarganya di rumah",
    option_b: "Menjelaskan kekurangan berkas dengan ramah dan singkat, lalu mengarahkan ke meja informasi atau petugas pendamping agar segera dibantu tanpa menghambat antrean",
    option_c: "Meninggalkan loket untuk mengisi seluruh formulir daring milik warga tersebut sampai selesai",
    option_d: "Meminta warga tersebut membaca papan pengumuman yang ada di ruang tunggu",
    option_e: "Tetap memproses berkasnya meskipun tidak lengkap agar antrean cepat bergerak",
    correct_answer: null,
    tkp_scores: { A: 2, B: 5, C: 4, D: 1, E: 3 },
    explanation_text:
      "Dalam Pelayanan Publik TKP, skor tertinggi (5) diberikan pada solusi yang empatik, ramah, taat prosedur, sekaligus menjaga kelancaran pelayanan untuk pengguna layanan lainnya.",
  },
  {
    category: "TKP",
    sub_topic: "Jejaring Kerja",
    question_text:
      "Anda ditugaskan dalam tim lintas bidang untuk menyusun sistem pelaporan baru. Salah satu anggota dari bidang lain sering terlambat mengirimkan data sehingga jadwal tim terancam mundur. Sikap Anda adalah...",
    option_a: "Melaporkannya langsung ke pimpinan agar anggota tersebut segera diganti",
    option_b: "Mengerjakan bagian datanya sendiri tanpa memberitahu anggota tersebut",
    option_c: "Menghubungi anggota tersebut secara baik-baik untuk menanyakan kendala yang dihadapi dan menyepakati jadwal penyerahan data yang realistis",
    option_d: "Menunggu saja sampai data dikirimkan agar tidak menimbulkan konflik antarbidang",
    option_e: "Menyampaikan keluhan di grup pesan tim secara terbuka supaya menjadi perhatian semua orang",
    correct_answer: null,
    tkp_scores: { A: 2, B: 3, C: 5, D: 1, E: 4 },
    explanation_text:
      "Aspek Jejaring Kerja menilai kemampuan komunikasi asertif, kolaborasi, dan pemecahan masalah bersama tanpa memperkeruh hubungan kerja.",
  },
  {
    category: "TKP",
    sub_topic: "Teknologi Informasi & Komunikasi",
    question_text:
      "Instansi Anda mulai menerapkan aplikasi absensi dan pengarsipan berbasis digital yang baru, namun beberapa rekan kerja senior mengeluh kesulitan beradaptasi. Sebagai pegawai yang lebih cepat memahami teknologi, apa yang Anda lakukan?",
    option_a: "Fokus menyelesaikan pekerjaan sendiri karena sosialisasi adalah tugas tim IT",
    option_b: "Membuat panduan ringkas langkah demi langkah dan meluangkan waktu mendampingi rekan yang kesulitan saat jam istirahat atau sela kerja",
    option_c: "Menyarankan pimpinan membatalkan penggunaan aplikasi karena belum semua siap",
    option_d: "Membantu mengisikan absensi dan arsip rekan senior setiap hari agar cepat selesai",
    option_e: "Mengirimkan tautan video tutorial resmi dari pusat jika ada yang bertanya",
    correct_answer: null,
    tkp_scores: { A: 2, B: 5, C: 1, D: 3, E: 4 },
    explanation_text:
      "Adaptasi TIK yang baik mencakup kemauan berinovasi sekaligus memberdayakan rekan kerja agar mandiri menggunakan sistem digital sesuai prosedur.",
  },
  {
    category: "TKP",
    sub_topic: "Profesionalisme",
    question_text:
      "Menjelang akhir jam kerja, atasan meminta Anda merevisi laporan penting yang harus dipresentasikan besok pagi, padahal Anda sudah berjanji menghadiri acara keluarga. Sikap Anda adalah...",
    option_a: "Menolak permintaan atasan karena tugas diberikan mendekati jam pulang",
    option_b: "Menerima tugas tersebut dengan menunda sebentar acara keluarga dan mengabari keluarga, lalu menyelesaikan revisi secara optimal",
    option_c: "Menyerahkan pekerjaan tersebut kepada rekan magang agar Anda tetap bisa pulang tepat waktu",
    option_d: "Mengerjakannya dengan terburu-buru asal selesai sebelum jam pulang",
    option_e: "Meminta izin mengerjakan esok pagi saja satu jam sebelum presentasi dimulai",
    correct_answer: null,
    tkp_scores: { A: 1, B: 5, C: 2, D: 3, E: 4 },
    explanation_text:
      "Profesionalisme mengutamakan tanggung jawab dan kualitas hasil kerja pada situasi mendesak dengan komunikasi yang baik kepada pihak keluarga.",
  },
  {
    category: "TKP",
    sub_topic: "Anti Radikalisme",
    question_text:
      "Di grup percakapan lingkungan tempat tinggal Anda beredar pesan berantai bernada provokatif yang menyudutkan kelompok tertentu tanpa sumber berita yang jelas. Bagaimana sikap Anda?",
    option_a: "Ikut meneruskan pesan tersebut ke grup lain untuk menanyakan kebenarannya",
    option_b: "Mengabaikan pesan tersebut dan langsung keluar dari grup percakapan",
    option_c: "Menegur pengirim dengan kata-kata keras di grup agar merasa malu",
    option_d: "Tidak meneruskan pesan, memeriksa fakta dari sumber resmi, lalu mengingatkan anggota grup secara santun untuk menyaring informasi sebelum menyebarkannya",
    option_e: "Menyukai pesan tersebut sebagai tanda telah membaca informasi dari tetangga",
    correct_answer: null,
    tkp_scores: { A: 1, B: 3, C: 2, D: 5, E: 4 },
    explanation_text:
      "Indikator Anti Radikalisme menekankan sikap tenang, tabayyun/cek fakta, menolak hoaks dan ujaran kebencian, serta menjaga kerukunan sosial.",
  },
];

