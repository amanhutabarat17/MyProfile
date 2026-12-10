/* ===================== PROYEK WEB ===================== */
export const webProjects = [
  {
    eyebrow: "Proyek PKL — Laravel",
    title: "Sistem Penjadwalan Kunjungan BPJS",
    desc: "Aplikasi manajemen klaim JKM berbasis web untuk BPJS Ketenagakerjaan. Dashboard menampilkan status klaim dengan kode warna otomatis — merah untuk klaim lebih dari 6 bulan, kuning untuk kurang dari 6 bulan, dan hijau untuk yang sudah diterima. Dilengkapi fitur ekspor data ke Excel dan integrasi lokasi kunjungan petugas secara real-time.",
    tech: ["Laravel", "Export Excel", "Lokasi", "MySQL"],
    link: "https://github.com/amanhutabarat17/PKL.git",
    images: [
      { path: "/assets/projekPKlLaravel.jpeg", caption: "Tampilan dashboard admin Sistem Penjadwalan BPJS. Kode warna otomatis membantu petugas memprioritaskan klaim lama." },
      { path: "/assets/projekPKLLARAVEL1.jpeg", caption: "Fitur pencarian dan filter klaim yang efisien. Memudahkan dalam pengelolaan data ribuan kunjungan." },
    ],
  },
  {
    eyebrow: "Proyek Mandiri — PHP Native",
    title: "BRay.Store — Toko Sepatu Kasir & Admin",
    desc: "Platform penjualan sepatu dengan dua mode akses: panel kasir untuk transaksi harian dan panel admin untuk manajemen produk dan laporan. Terintegrasi dengan Midtrans untuk mendukung berbagai metode pembayaran termasuk QRIS, virtual account BCA/BNI/Mandiri, ShopeePay, dan kartu kredit.",
    tech: ["PHP Native", "Midtrans", "MySQL"],
    link: "https://github.com/amanhutabarat17/TokoSepatu.git",
    images: [
      { path: "/assets/proyekphpnative.jpeg", caption: "Halaman katalog produk sepatu yang responsif untuk panel admin. Pengelolaan stok dan detail produk dilakukan di sini." },
      { path: "/assets/proyekphpnative1.jpeg", caption: "Formulir tambah produk baru. Dilengkapi validasi backend dan frontend PHP Native." },
    ],
  },
  {
    eyebrow: "Proyek Skripsi — Python + Streamlit",
    title: "Prediksi Harga Saham Sektor Energi Terbarukan",
    desc: "Tersedia inputan excel untuk data historis harga saham, lalu model prediksi berbasis Random Forest Regression dan Exponential Moving Average akan memproses data tersebut dan menampilkan hasil prediksi harga saham di masa depan. Dilengkapi visualisasi grafik interaktif untuk memudahkan analisis.",
    tech: ["Python", "Random Forest", "Streamlit", "SQLite"],
    link: "https://github.com/amanhutabarat17/RenewableStockPrediction.git",
    images: [
      { path: "/assets/prediksiUI.png", caption: "Tampilan sistem prediksi harga saham untuk PT.KEEN dan PT.ARKO, harga saham akan diprediksi apabila kita telah memasukkan file excel yang berisi history harga saham masing-masing perusahaan. Kita juga bisa memilih hasil prediksi mana yang akan ditampilkan dilayar utama." },
    ],
  },
  {
    eyebrow: "Proyek Mandiri — Vue + Spring Boot",
    title: "RestoKu — Sistem Pemesanan Resto 3 Role",
    desc: "Aplikasi pemesanan resto dengan tiga peran: Pelanggan scan QR meja, lihat foto asli menu, dan bayar langsung lewat Midtrans tanpa perlu login. Kasir memantau pesanan masuk secara real-time dan mengelola pembayaran. Admin mengelola menu (termasuk upload foto), stok, dan laporan penjualan.",
    tech: ["Vue.js", "Spring Boot", "Midtrans", "PostgreSQL", "WebSocket"],
    link: "https://github.com/amanhutabarat17/Restoran_SpringBoot.git",
    images: [
      { path: "/assets/restoku_customer_menu.png", caption: "Tampilan menu utama dari sisi pelanggan. Integrasi backend memungkinkan pembaruan menu secara instan dan tampilan foto asli hidangan yang menggugah selera." },
      { path: "/assets/restoku_customer_payment.png", caption: "Halaman pembayaran pelanggan. Terintegrasi langsung dengan gateway pembayaran Midtrans, memungkinkan transaksi aman via QRIS, Virtual Account, dan E-Wallet." },
      { path: "/assets/restoku_customer_order_status.png", caption: "Pelacakan status pesanan pelanggan secara real-time. Menunjukkan integrasi database dan websocket untuk pembaruan status 'Menunggu', 'Diproses', dan 'Siap'." },
      { path: "/assets/restoku_cashier_order_list.png", caption: "Daftar pesanan di panel Kasir. Pesanan masuk dari pelanggan melalui web baik login maupun tidak login (Login mendapatkan poin) dan walk-in POS terpusat di sini untuk pemrosesan yang efisien." },
      { path: "/assets/restoku_admin_menu.png", caption: "Menu utama Admin untuk mengelola produk, pengaturan promo dan kasir." },
      { path: "/assets/restoku_admin_reports.png", caption: "Dashboard laporan penjualan Admin. Menampilkan agregasi data transaksional, laporan harian, dan ringkasan omzet dengan visualisasi grafik yang interaktif." },
    ],
  },

];

/* ===================== PROYEK IoT ===================== */
export const iotProjects = [
  {
    eyebrow: "Proyek Mandiri — IoT",
    title: "Sistem Kontrol Garasi Parkir Otomatis",
    desc: "Sistem garasi parkir pintar yang bisa dikontrol naik-turun langsung dari HP dan juga website. Menggunakan sensor reed magnetic untuk memantau status pintu garasi dan sensor ultrasonik untuk mendeteksi posisi kendaraan secara otomatis saat proses parkir, sehingga pergerakan pintu garasi lebih presisi dan aman.",
    tech: ["IoT", "Mikrokontroler", "Sensor Ultrasonik", "Reed Magnetic Sensor", "Kontrol via HP"],
    // Proyek ini didemokan lewat video, bukan galeri foto
    video: "/assets/garasiParkir.mp4",
  },
  {
    eyebrow: "Proyek Mandiri — IoT",
    title: "Kerangka Robot Pengantar Makanan",
    desc: "Kerangka robot pengantar makanan berbasis IoT. Sensor warna digunakan untuk mendeteksi titik pemberhentian di setiap meja, sedangkan sensor garis memandu robot menuju titik tujuan dan kembali pulang ke terminal. Pengantaran dikontrol lewat HP atau komputer.",
    tech: ["IoT", "Mikrokontroler", "Sensor Warna", "Sensor Garis", "Kontrol via HP & Komputer"],
    images: [
      { path: "/assets/robot1.jpeg", caption: "Tampak depan kerangka robot pengantar makanan. Sensor warna dan sensor garis dipasang di bagian bawah untuk membaca jalur dan titik pemberhentian." },
      { path: "/assets/robotsamping.jpeg", caption: "Tampak samping kerangka robot. Memperlihatkan susunan mikrokontroler dan penggerak." },
    ],
  },
];
