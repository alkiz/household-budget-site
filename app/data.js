// data.js — Data contoh DompetKu.
//
// SEMUA angka di sini adalah data contoh untuk sebuah keluarga fiktif
// ("Keluarga Rahma", 4 orang). Situs ini tidak menampilkan statistik
// nasional atau data nyata apa pun — angkanya hanya contoh agar semua
// fitur bisa dicoba langsung. Pengguna bisa mengubah, menambah, dan
// menghapus semuanya; tombol "Reset data contoh" mengembalikan set ini.
const SAMPLE_DATA = {
  household: { name: 'Keluarga Rahma', members: 4, note: 'Data contoh' },
  months: ['2026-09', '2026-10', '2026-11'],
  currentMonth: '2026-11',
  categories: [
    { id: 'belanja', name: 'Belanja Harian', color: '#059669', icon: '🛒' },
    { id: 'tagihan', name: 'Tagihan & Utilitas', color: '#0284c7', icon: '💡' },
    { id: 'transportasi', name: 'Transportasi', color: '#d97706', icon: '🛵' },
    { id: 'makan', name: 'Makan di Luar', color: '#e11d48', icon: '🍽️' },
    { id: 'hiburan', name: 'Hiburan', color: '#7c3aed', icon: '🎬' },
    { id: 'tabungan', name: 'Tabungan', color: '#0d9488', icon: '🐷' },
    { id: 'pemasukan', name: 'Pemasukan', color: '#16a34a', icon: '💰' },
  ],
  // Anggaran bulanan per kategori (Rp). Total rencana: Rp 7.200.000.
  budgets: {
    belanja: 2000000,
    tagihan: 1500000,
    transportasi: 800000,
    makan: 900000,
    hiburan: 500000,
    tabungan: 1500000,
  },
  goals: [
    { id: 'g1', name: 'Dana Darurat', target: 10000000, saved: 4250000, monthly: 500000, note: 'Untuk keadaan tak terduga' },
    { id: 'g2', name: 'Liburan Keluarga', target: 5000000, saved: 1800000, monthly: 300000, note: 'Liburan akhir tahun ke Yogyakarta' },
    { id: 'g3', name: 'DP Rumah', target: 50000000, saved: 7500000, monthly: 700000, note: 'Target 3 tahun lagi' },
  ],
  // amount: negatif = pengeluaran, positif = pemasukan.
  transactions: [
    // ---- September 2026 ----
    { id: 't901', date: '2026-09-01', desc: 'Gaji bulanan', amount: 7500000, cat: 'pemasukan' },
    { id: 't902', date: '2026-09-01', desc: 'Listrik PLN', amount: -310000, cat: 'tagihan' },
    { id: 't903', date: '2026-09-03', desc: 'Belanja pasar minggu 1', amount: -360000, cat: 'belanja' },
    { id: 't904', date: '2026-09-05', desc: 'Internet rumah', amount: -299000, cat: 'tagihan' },
    { id: 't905', date: '2026-09-06', desc: 'Bensin motor', amount: -50000, cat: 'transportasi' },
    { id: 't906', date: '2026-09-08', desc: 'Belanja supermarket', amount: -540000, cat: 'belanja' },
    { id: 't907', date: '2026-09-11', desc: 'Air PDAM', amount: -140000, cat: 'tagihan' },
    { id: 't908', date: '2026-09-13', desc: 'Makan siang keluarga', amount: -160000, cat: 'makan' },
    { id: 't909', date: '2026-09-15', desc: 'Penghasilan sampingan', amount: 1000000, cat: 'pemasukan' },
    { id: 't910', date: '2026-09-15', desc: 'Tabungan otomatis', amount: -1500000, cat: 'tabungan' },
    { id: 't911', date: '2026-09-18', desc: 'Belanja pasar minggu 3', amount: -390000, cat: 'belanja' },
    { id: 't912', date: '2026-09-20', desc: 'Bioskop akhir pekan', amount: -150000, cat: 'hiburan' },
    { id: 't913', date: '2026-09-24', desc: 'Ojek online', amount: -42000, cat: 'transportasi' },
    { id: 't914', date: '2026-09-26', desc: 'Belanja supermarket', amount: -470000, cat: 'belanja' },
    // ---- Oktober 2026 ----
    { id: 'ta01', date: '2026-10-01', desc: 'Gaji bulanan', amount: 7500000, cat: 'pemasukan' },
    { id: 'ta02', date: '2026-10-01', desc: 'Listrik PLN', amount: -335000, cat: 'tagihan' },
    { id: 'ta03', date: '2026-10-02', desc: 'Belanja pasar minggu 1', amount: -410000, cat: 'belanja' },
    { id: 'ta04', date: '2026-10-04', desc: 'Bensin motor', amount: -55000, cat: 'transportasi' },
    { id: 'ta05', date: '2026-10-05', desc: 'Internet rumah', amount: -299000, cat: 'tagihan' },
    { id: 'ta06', date: '2026-10-07', desc: 'Belanja supermarket', amount: -640000, cat: 'belanja' },
    { id: 'ta07', date: '2026-10-09', desc: 'Makan malam luar', amount: -225000, cat: 'makan' },
    { id: 'ta08', date: '2026-10-11', desc: 'Air PDAM', amount: -152000, cat: 'tagihan' },
    { id: 'ta09', date: '2026-10-13', desc: 'Belanja pasar minggu 2', amount: -430000, cat: 'belanja' },
    { id: 'ta10', date: '2026-10-15', desc: 'Penghasilan sampingan', amount: 1000000, cat: 'pemasukan' },
    { id: 'ta11', date: '2026-10-15', desc: 'Tabungan otomatis', amount: -1500000, cat: 'tabungan' },
    { id: 'ta12', date: '2026-10-17', desc: 'Langganan streaming', amount: -54000, cat: 'hiburan' },
    { id: 'ta13', date: '2026-10-19', desc: 'Jajan anak', amount: -135000, cat: 'belanja' },
    { id: 'ta14', date: '2026-10-21', desc: 'Ojek online', amount: -60000, cat: 'transportasi' },
    { id: 'ta15', date: '2026-10-23', desc: 'Belanja supermarket', amount: -590000, cat: 'belanja' },
    { id: 'ta16', date: '2026-10-25', desc: 'Makan siang keluarga', amount: -190000, cat: 'makan' },
    { id: 'ta17', date: '2026-10-27', desc: 'Pulsa & paket data', amount: -100000, cat: 'tagihan' },
    // ---- November 2026 (bulan berjalan, paling rinci) ----
    { id: 'tb01', date: '2026-11-01', desc: 'Gaji bulanan', amount: 7500000, cat: 'pemasukan' },
    { id: 'tb02', date: '2026-11-01', desc: 'Listrik PLN', amount: -320000, cat: 'tagihan' },
    { id: 'tb03', date: '2026-11-02', desc: 'Belanja pasar minggu 1', amount: -385000, cat: 'belanja' },
    { id: 'tb04', date: '2026-11-03', desc: 'Bensin motor', amount: -52000, cat: 'transportasi' },
    { id: 'tb05', date: '2026-11-04', desc: 'Makan siang keluarga', amount: -145000, cat: 'makan' },
    { id: 'tb06', date: '2026-11-05', desc: 'Internet rumah', amount: -299000, cat: 'tagihan' },
    { id: 'tb07', date: '2026-11-07', desc: 'Belanja supermarket', amount: -612000, cat: 'belanja' },
    { id: 'tb08', date: '2026-11-08', desc: 'Bioskop akhir pekan', amount: -180000, cat: 'hiburan' },
    { id: 'tb09', date: '2026-11-09', desc: 'Ojek online', amount: -48000, cat: 'transportasi' },
    { id: 'tb10', date: '2026-11-11', desc: 'Air PDAM', amount: -145000, cat: 'tagihan' },
    { id: 'tb11', date: '2026-11-12', desc: 'Warung makan', amount: -86000, cat: 'makan' },
    { id: 'tb12', date: '2026-11-13', desc: 'Belanja pasar minggu 2', amount: -402000, cat: 'belanja' },
    { id: 'tb13', date: '2026-11-15', desc: 'Penghasilan sampingan', amount: 1000000, cat: 'pemasukan' },
    { id: 'tb14', date: '2026-11-15', desc: 'Tabungan otomatis', amount: -1500000, cat: 'tabungan' },
    { id: 'tb15', date: '2026-11-16', desc: 'Bensin motor', amount: -55000, cat: 'transportasi' },
    { id: 'tb16', date: '2026-11-18', desc: 'Jajan anak', amount: -120000, cat: 'belanja' },
    { id: 'tb17', date: '2026-11-19', desc: 'Langganan streaming', amount: -54000, cat: 'hiburan' },
    { id: 'tb18', date: '2026-11-20', desc: 'Makan malam luar', amount: -210000, cat: 'makan' },
    { id: 'tb19', date: '2026-11-21', desc: 'Belanja supermarket', amount: -588000, cat: 'belanja' },
    { id: 'tb20', date: '2026-11-23', desc: 'Pulsa & paket data', amount: -100000, cat: 'tagihan' },
    { id: 'tb21', date: '2026-11-24', desc: 'Parkir & tol', amount: -75000, cat: 'transportasi' },
    { id: 'tb22', date: '2026-11-25', desc: 'Belanja pasar minggu 3', amount: -355000, cat: 'belanja' },
  ],
};
