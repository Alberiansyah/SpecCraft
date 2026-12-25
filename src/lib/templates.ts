export interface PrdTemplate {
  id: string;
  category: "UMKM" | "Bisnis Web" | "Operasional" | "Jasa" | "Edukasi" | "Produktivitas" | "Delta";
  kind: "new" | "feature";
  title: string;
  summary: string;
  targetUser: string;
  platform: string;
  ideaRaw: string;
  defaultMustNotChange?: string[];
}

export const PRD_TEMPLATES: PrdTemplate[] = [
  // ── UMKM ──────────────────────────────────────────────────────────────────
  {
    id: "pos-umkm",
    category: "UMKM",
    kind: "new",
    title: "Kasir POS Kedai Kopi & UMKM",
    summary: "Pencatatan pesanan cepat, pembayaran tunai & QRIS, stok bahan harian, serta laporan tutup kasir.",
    targetUser: "Kasir & pemilik kedai UMKM",
    platform: "Web responsif (tablet kasir + HP pemilik)",
    ideaRaw:
      "Aplikasi kasir (POS) ringan untuk kedai kopi dan UMKM kuliner. Kasir login dengan PIN, pilih menu dalam grid cepat, catat catatan pesanan (less sugar, takeaway), pilih bayar Tunai atau QRIS dinamis, cetak struk thermal 58mm, dan rekap tutup kasir harian. Pemilik punya dashboard omzet harian, menu terlaris, dan peringatan stok bahan baku tipis.",
  },
  {
    id: "laundry-kiloan",
    category: "UMKM",
    kind: "new",
    title: "Manajemen Laundry Kiloan & Satuan",
    summary: "Nota timbangan otomatis, pelacakan status cucian (cuci/setrika/siap ambil), dan notifikasi WhatsApp.",
    targetUser: "Kasir counter, kurir antar-jemput & pemilik laundry",
    platform: "Web mobile-first + tablet kasir",
    ideaRaw:
      "Aplikasi operasional laundry kiloan dan satuan. Kasir mencatat pelanggan, berat cucian/jumlah item, paket (reguler/kilat), status bayar (lunas/DP/bayar saat ambil), dan estimasi selesai. Pekerja memperbarui tahap (diterima → dicuci → disetrika → siap ambil → selesai). Pelanggan mendapat tautan cek status via WhatsApp tanpa login. Pemilik memantau omzet, cucian telat, dan piutang belum lunas.",
  },
  {
    id: "catering-po",
    category: "UMKM",
    kind: "new",
    title: "Sistem Pre-Order Catering & Dapur Rumahan",
    summary: "Buka kloter menu harian/mingguan, kuota porsi otomatis, rekap belanja dapur, dan daftar antar kurir.",
    targetUser: "Pemilik catering & pelanggan langganan",
    platform: "Web katalog publik + dashboard dapur",
    ideaRaw:
      "Aplikasi pre-order (PO) untuk bisnis catering rumahan dan kue. Admin membuka batch/kloter PO dengan tanggal tutup dan kuota porsi. Pembeli memilih menu, tanggal kirim, alamat, dan unggah bukti transfer/QRIS. Setelah kloter tutup, sistem otomatis membuat rekap total porsi per menu, daftar belanja bahan kasar, serta lembar checklist pengiriman untuk kurir.",
  },

  // ── Bisnis Web ────────────────────────────────────────────────────────────
  {
    id: "produk-digital",
    category: "Bisnis Web",
    kind: "new",
    title: "Etalase Toko Produk Digital",
    summary: "Katalog e-book/template, checkout otomatis QRIS/VA, halaman akses unduhan aman bertoken, dan kupon diskon.",
    targetUser: "Kreator digital & pembeli umum",
    platform: "Web (mobile-first)",
    ideaRaw:
      "Platform toko mandiri untuk menjual produk digital seperti e-book, template Notion, dan preset desain. Pengunjung bisa melihat detail produk, menerapkan kode kupon, checkout tanpa wajib daftar akun lewat pembayaran QRIS/VA, lalu menerima tautan unduhan terproteksi batas waktu & batas klik. Admin bisa upload file, kelola pesanan, lihat konversi, dan kirim ulang link akses.",
  },
  {
    id: "invoice-freelancer",
    category: "Bisnis Web",
    kind: "new",
    title: "Invoice, Penawaran & Tagihan Freelancer",
    summary: "Buat quotation → invoice PDF rapi, pelacakan DP/termin, pengingat jatuh tempo, dan rekap pajak tahunan.",
    targetUser: "Freelancer, konsultan & studio kecil",
    platform: "Web desktop + mobile preview",
    ideaRaw:
      "Aplikasi penagihan sederhana untuk freelancer dan studio kecil. User menyimpan data klien, membuat penawaran (quotation) yang bisa dikonversi 1 klik ke invoice bertahap (DP 50% / pelunasan), mencetak PDF rapi dengan logo & rekening, menandai status (draft, terkirim, jatuh tempo, lunas), serta melihat rekap pemasukan bulanan dan estimasi pajak tahunan.",
  },
  {
    id: "membership-komunitas",
    category: "Bisnis Web",
    kind: "new",
    title: "Portal Membership & Konten Eksklusif",
    summary: "Akses artikel/video berbayar, perpanjangan otomatis/manual bulanan, direktori anggota, dan pengumuman.",
    targetUser: "Pengelola komunitas & anggota berlangganan",
    platform: "Web responsif",
    ideaRaw:
      "Portal membership privat untuk komunitas kreator atau asosiasi profesi. Anggota mendaftar, membayar iuran bulanan/tahunan (status aktif/masa tenggang/nonaktif), lalu mengakses konten eksklusif, rekaman webinar, arsip file, dan direktori sesama anggota. Admin mengelola paket tier, menyetujui pembayaran manual atau webhook, serta mengirim pengumuman ke anggota aktif.",
  },

  // ── Operasional ───────────────────────────────────────────────────────────
  {
    id: "absensi-karyawan",
    category: "Operasional",
    kind: "new",
    title: "Absensi Karyawan & Rekap Cuti",
    summary: "Check-in lokasi/foto, pengajuan izin/cuti berjenjang, jadwal shift sederhana, dan ekspor payroll bulanan.",
    targetUser: "Karyawan lapangan/kantor & HR",
    platform: "Web PWA (mobile-first) + dashboard HR desktop",
    ideaRaw:
      "Aplikasi absensi karyawan untuk tim 15–150 orang. Karyawan melakukan clock-in/clock-out berbasis radius lokasi kantor + swafoto ringan, melihat riwayat jam kerja, dan mengajukan izin/cuti/lembur dengan lampiran. HR/atasan menyetujui pengajuan dalam satu klik, mengatur shift dasar, mendeteksi keterlambatan berulang, dan mengekspor rekap CSV bulanan siap hitung payroll.",
  },
  {
    id: "analytics-ops",
    category: "Operasional",
    kind: "new",
    title: "Dashboard Penjualan & Stok Multi-Cabang",
    summary: "Pemantauan omzet lintas cabang, mutasi stok antar gudang, target bulanan, dan log perubahan harga.",
    targetUser: "Manajer operasional & admin gudang",
    platform: "Web desktop + tablet",
    ideaRaw:
      "Dashboard operasional internal untuk usaha retail 2–10 cabang. Admin cabang mencatat barang masuk/keluar dan transfer stok antar cabang dengan alur persetujuan. Manajer melihat perbandingan omzet, margin kotor, dead-stock > 30 hari, target bulanan, serta jejak audit siapa mengubah harga atau menyesuaikan stok.",
  },
  {
    id: "helpdesk-aset",
    category: "Operasional",
    kind: "new",
    title: "Ticketing Helpdesk & Inventaris Aset Kantor",
    summary: "Pencatatan tiket kendala IT/GA dengan SLA, QR label aset laptop/alat, dan riwayat peminjaman & servis.",
    targetUser: "Karyawan & tim IT/GA internal",
    platform: "Web internal desktop + scan QR mobile",
    ideaRaw:
      "Sistem helpdesk internal dan inventaris aset untuk perusahaan 20–300 karyawan. Karyawan mengirim tiket kendala (kategori IT/GA, prioritas, lampiran foto) dan melacak statusnya. Tim teknis menangani tiket dengan target SLA, komentar internal, dan penugasan PIC. Setiap aset (laptop, monitor, proyektor) punya kode QR unik yang mencatat pemegang saat ini, masa garansi, dan riwayat servis.",
  },
  {
    id: "kas-keuangan-tim",
    category: "Operasional",
    kind: "new",
    title: "Pencatatan Kas Kecil & Reimbursement",
    summary: "Pengajuan klaim bon/nota foto, persetujuan atasan 2 tahap, saldo kas berjalan, dan ekspor laporan bulanan.",
    targetUser: "Staf lapangan, manajer & finance",
    platform: "Web mobile-first + dashboard finance",
    ideaRaw:
      "Aplikasi kas kecil (petty cash) dan reimbursement operasional. Karyawan memfoto struk/nota, memilih kategori biaya (bensin, makan klien, ATK), dan mengajukan klaim. Manajer menyetujui atau menolak dengan alasan; finance menandai pencairan transfer dan mengunduh bukti rekap bulanan (CSV/PDF) beserta ringkasan saldo per divisi.",
  },

  // ── Jasa ──────────────────────────────────────────────────────────────────
  {
    id: "reservasi-booking",
    category: "Jasa",
    kind: "new",
    title: "Sistem Booking Barbershop / Klinik",
    summary: "Kalender slot real-time, pilih cabang & terapis/staf, DP opsional, pengingat WhatsApp, dan anti double-booking.",
    targetUser: "Pelanggan jasa & resepsionis cabang",
    platform: "Web publik + dashboard operasional",
    ideaRaw:
      "Sistem reservasi slot waktu untuk barbershop, salon, atau klinik kecil. Pelanggan memilih layanan, cabang, staf/dokter, dan slot jam yang tersedia tanpa bentrok (anti double-booking atomik), isi nama & nomor WhatsApp, lalu membayar DP opsional. Resepsionis mengelola antrean walk-in vs booking online, jadwal libur staf, serta status datang/selesai/batal.",
  },
  {
    id: "bengkel-servis",
    category: "Jasa",
    kind: "new",
    title: "Tracking Servis Bengkel & Elektronik",
    summary: "Work order perbaikan, estimasi biaya sparepart & jasa, approval pelanggan, dan kartu garansi digital.",
    targetUser: "Teknisi, kasir bengkel & pemilik kendaraan/alat",
    platform: "Web tablet bengkel + halaman cek status publik",
    ideaRaw:
      "Aplikasi manajemen servis untuk bengkel motor/mobil atau tempat servis HP/laptop. Kasir membuat tiket servis dengan keluhan awal, kondisi fisik, dan foto. Teknisi mencatat diagnosa, kebutuhan sparepart, dan estimasi harga. Pelanggan membuka tautan unik untuk menyetujui estimasi biaya, memantau progres perbaikan, hingga menerima nota digital & masa garansi setelah lunas.",
  },
  {
    id: "rental-alat",
    category: "Jasa",
    kind: "new",
    title: "Sistem Rental Kendaraan / Alat Outdoor",
    summary: "Ketersediaan unit per tanggal, kalkulasi tarif harian/paket, ceklist kondisi serah terima, dan denda keterlambatan.",
    targetUser: "Admin rental & penyewa",
    platform: "Web katalog publik + dashboard admin",
    ideaRaw:
      "Aplikasi manajemen penyewaan kamera, tenda/alat outdoor, atau kendaraan harian. Admin mendaftarkan unit dengan nomor seri, foto, stok, dan tarif sewa. Sistem mencegah bentrok jadwal sewa antar tanggal, menghitung DP, deposit jaminan, serta denda otomatis bila pengembalian telat. Dilengkapi checklist kondisi fisik & foto saat serah terima dan pengembalian.",
  },

  // ── Edukasi ───────────────────────────────────────────────────────────────
  {
    id: "lms-kursus",
    category: "Edukasi",
    kind: "new",
    title: "Portal Kelas Online & Sertifikat",
    summary: "Katalog kelas terstruktur (modul → video/artikel), progres belajar, kuis evaluasi, dan sertifikat verifikasi kode unik.",
    targetUser: "Peserta kelas & instruktur",
    platform: "Web responsif",
    ideaRaw:
      "Platform LMS internal/komunitas untuk kursus online terstruktur. Peserta membuka modul berurutan (video, catatan Markdown, lampiran), menandai selesai, mengerjakan kuis singkat dengan ambang kelulusan, dan mengunduh sertifikat PDF ber-QR verifikasi. Instruktur dapat menyusun kurikulum, melihat progres peserta, dan moderasi tanya-jawab tiap materi.",
  },
  {
    id: "bimbel-spp",
    category: "Edukasi",
    kind: "new",
    title: "Administrasi Bimbel, SPP & Jurnal Kelas",
    summary: "Data siswa & jadwal kelas, tagihan SPP bulanan, absensi pertemuan, dan catatan perkembangan untuk orang tua.",
    targetUser: "Admin bimbel, tutor & orang tua murid",
    platform: "Web responsif",
    ideaRaw:
      "Sistem administrasi untuk bimbingan belajar atau kursus privat. Admin mengelola data siswa, paket pertemuan, kelas, dan tagihan SPP bulanan beserta status lunas/tunggakan. Tutor mencatat absensi tiap sesi dan menulis catatan progres singkat. Orang tua memiliki tautan read-only untuk melihat sisa kuota pertemuan, catatan tutor, dan riwayat pembayaran.",
  },

  // ── Produktivitas ─────────────────────────────────────────────────────────
  {
    id: "crm-prospek",
    category: "Produktivitas",
    kind: "new",
    title: "Mini CRM & Pipeline Prospek WhatsApp",
    summary: "Kanban tahapan prospek (baru → follow-up → deal), pengingat jadwal follow-up, catatan obrolan, dan konversi tim sales.",
    targetUser: "Tim sales & manajer bisnis",
    platform: "Web desktop + mobile cepat",
    ideaRaw:
      "CRM ringan untuk tim sales UMKM yang berjualan lewat WhatsApp. Setiap lead dicatat dengan sumber iklan, produk minat, nominal potensial, dan PIC sales. Prospek bergerak di board pipeline (Lead Baru → Dihubungi → Negosiasi → Deal → Gagal). Dilengkapi tombol buka WhatsApp langsung dengan template pesan, pengingat follow-up harian, dan laporan rasio konversi per sales.",
  },
  {
    id: "event-qr-checkin",
    category: "Produktivitas",
    kind: "new",
    title: "Portal Registrasi Event & Check-in QR",
    summary: "Halaman daftar acara, tiket QR unik per peserta, validasi scan anti duplikat di meja registrasi, dan rekap kehadiran.",
    targetUser: "Panitia acara & peserta",
    platform: "Web publik + scanner kamera mobile",
    ideaRaw:
      "Aplikasi manajemen registrasi untuk workshop, seminar, atau gathering komunitas. Panitia membuat event, jenis tiket (gratis/berbayar), dan kuota peserta. Setelah daftar/terkonfirmasi, peserta mendapat e-ticket kode QR unik. Di hari acara, panitia memindai QR lewat kamera HP dengan validasi instan (hijau valid / merah sudah dipakai) dan memantau persentase kehadiran live.",
  },

  // ── Delta (1→N Existing App) ──────────────────────────────────────────────
  {
    id: "delta-qris-webhook",
    category: "Delta",
    kind: "feature",
    title: "Tambah Pembayaran QRIS Otomatis & Webhook",
    summary: "Delta PRD untuk menambahkan checkout QRIS dinamis + verifikasi webhook aman tanpa mengganggu metode bayar lama.",
    targetUser: "Pengguna checkout & sistem backend existing",
    platform: "Tambahan pada app existing (1→N)",
    ideaRaw:
      "Tambahkan metode pembayaran QRIS otomatis (mis. Midtrans/Xendit) ke alur checkout yang sudah berjalan. Order QRIS dibuat berstatus PENDING dengan masa berlaku 15 menit, sistem menerima webhook terverifikasi signature secara idempoten untuk menandai PAID, dan menyediakan fallback cek status manual. Metode pembayaran lama (tunai/transfer manual) wajib tetap berfungsi persis seperti sebelumnya.",
    defaultMustNotChange: [
      "Alur transaksi tunai / transfer manual existing jangan diubah",
      "Skema kolom order lama tetap backward-compatible (nullable untuk data historis)",
      "Endpoint webhook wajib memvalidasi cryptographic signature & idempotency key",
    ],
  },
  {
    id: "delta-rbac-audit",
    category: "Delta",
    kind: "feature",
    title: "Tambah Multi-Role (RBAC) & Audit Log",
    summary: "Delta PRD untuk menambahkan pembatasan akses per peran dan log aktivitas penting tanpa mengunci akun admin lama.",
    targetUser: "Admin, staf operasional & auditor internal",
    platform: "Tambahan pada app existing (1→N)",
    ideaRaw:
      "Tambahkan sistem peran (Owner, Admin, Staf, Viewer) dan tabel audit log append-only untuk mencatat aksi sensitif (ubah harga, hapus data, ekspor laporan, ubah hak akses). Pastikan seluruh akun yang sudah terdaftar otomatis mendapat peran Owner/Admin saat migrasi agar tidak ada pengguna terkunci.",
    defaultMustNotChange: [
      "Akun existing tidak boleh kehilangan akses saat migrasi pertama",
      "Format session/login yang berjalan sekarang tetap kompatibel",
      "Route API lama tetap mengembalikan status code & kontrak JSON yang sama",
    ],
  },
];
