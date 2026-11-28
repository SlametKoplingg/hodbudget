// Data inti hodbudget: contoh rumah tangga Keluarga Andi & Maya (Jakarta, 4 orang).
// Semua angka di bawah ini saling mengunci:
//   pemasukan 9.800.000 = gaji Andi 8.000.000 + sampingan Maya 1.800.000
//   belanja 7.710.000 = jumlah 24 transaksi di bawah (per kategori dicek di bawah)
//   tabungan 1.200.000; sisa = 9.800.000 - 7.710.000 - 1.200.000 = 890.000
//   tagihan total 4.165.000 = dibayar 3.690.000 + belum dibayar 475.000
//   anggaran per kategori berjumlah tepat 9.800.000 (pangsa 25+25+10+9+12+6+13 = 100%)

export const HOUSEHOLD = {
  name: 'Keluarga Andi & Maya',
  city: 'Jakarta',
  members: 4,
  month: 'November 2026',
};

export const CATEGORIES = [
  { id: 'sewa', name: 'Sewa', accent: '#d9a05b', note: 'Kontrakan 2 kamar' },
  { id: 'makanan', name: 'Makanan', accent: '#34d399', note: 'Pasar, beras, makan di luar' },
  { id: 'transport', name: 'Transport', accent: '#2dd4bf', note: 'Motor, ojek, tol' },
  { id: 'tagihan', name: 'Tagihan', accent: '#93c5fd', note: 'Listrik, air, internet' },
  { id: 'pendidikan', name: 'Pendidikan', accent: '#fbbf24', note: 'SPP, buku, les' },
  { id: 'hiburan', name: 'Hiburan', accent: '#f472b6', note: 'Streaming, bioskop, bermain' },
  { id: 'tabungan', name: 'Tabungan', accent: '#10b981', note: 'Dana darurat & pendidikan' },
];

export const BUDGETS = {
  sewa: 2450000,
  makanan: 2450000,
  transport: 980000,
  tagihan: 882000,
  pendidikan: 1176000,
  hiburan: 588000,
  tabungan: 1274000,
};
// Pangsa anggaran dari pemasukan (persen, berjumlah 100).
export const BUDGET_SHARES = {
  sewa: 25, makanan: 25, transport: 10, tagihan: 9, pendidikan: 12, hiburan: 6, tabungan: 13,
};

export const INCOME_SOURCES = [
  { id: 'gaji-andi', name: 'Gaji Andi', detail: 'Karyawan swasta, gajian tiap tanggal 25', amount: 8000000 },
  { id: 'sampingan-maya', name: 'Sampingan Maya', detail: 'Jualan kue online', amount: 1800000 },
];

export const MONTHLY_SAVINGS = 1200000;

export const TRANSACTIONS = [
  { id: 'tx01', date: '2026-11-01', desc: 'Sewa kontrakan November', cat: 'sewa', amount: 2500000 },
  { id: 'tx02', date: '2026-11-02', desc: 'Belanja pasar minggu 1', cat: 'makanan', amount: 420000 },
  { id: 'tx03', date: '2026-11-09', desc: 'Belanja pasar minggu 2', cat: 'makanan', amount: 385000 },
  { id: 'tx04', date: '2026-11-16', desc: 'Belanja pasar minggu 3', cat: 'makanan', amount: 410000 },
  { id: 'tx05', date: '2026-11-23', desc: 'Belanja pasar minggu 4', cat: 'makanan', amount: 395000 },
  { id: 'tx06', date: '2026-11-05', desc: 'Beras 10 kg dan minyak goreng', cat: 'makanan', amount: 185000 },
  { id: 'tx07', date: '2026-11-12', desc: 'Jajan anak sekolah', cat: 'makanan', amount: 150000 },
  { id: 'tx08', date: '2026-11-15', desc: 'Makan di luar sekeluarga', cat: 'makanan', amount: 240000 },
  { id: 'tx09', date: '2026-11-03', desc: 'Bensin motor minggu 1', cat: 'transport', amount: 60000 },
  { id: 'tx10', date: '2026-11-10', desc: 'Bensin motor minggu 2', cat: 'transport', amount: 60000 },
  { id: 'tx11', date: '2026-11-17', desc: 'Bensin motor minggu 3', cat: 'transport', amount: 60000 },
  { id: 'tx12', date: '2026-11-24', desc: 'Bensin motor minggu 4', cat: 'transport', amount: 60000 },
  { id: 'tx13', date: '2026-11-07', desc: 'Ojek online ke kantor', cat: 'transport', amount: 180000 },
  { id: 'tx14', date: '2026-11-14', desc: 'Tol dan parkir', cat: 'transport', amount: 220000 },
  { id: 'tx15', date: '2026-11-20', desc: 'Servis motor berkala', cat: 'transport', amount: 300000 },
  { id: 'tx16', date: '2026-11-06', desc: 'Listrik PLN', cat: 'tagihan', amount: 320000 },
  { id: 'tx17', date: '2026-11-08', desc: 'Air PDAM', cat: 'tagihan', amount: 145000 },
  { id: 'tx18', date: '2026-11-10', desc: 'Internet rumah', cat: 'tagihan', amount: 275000 },
  { id: 'tx19', date: '2026-11-04', desc: 'SPP anak pertama', cat: 'pendidikan', amount: 450000 },
  { id: 'tx20', date: '2026-11-11', desc: 'Buku dan alat tulis', cat: 'pendidikan', amount: 200000 },
  { id: 'tx21', date: '2026-11-18', desc: 'Les bahasa Inggris anak', cat: 'pendidikan', amount: 150000 },
  { id: 'tx22', date: '2026-11-13', desc: 'Langganan streaming', cat: 'hiburan', amount: 65000 },
  { id: 'tx23', date: '2026-11-21', desc: 'Nonton bioskop sekeluarga', cat: 'hiburan', amount: 280000 },
  { id: 'tx24', date: '2026-11-26', desc: 'Taman bermain anak', cat: 'hiburan', amount: 200000 },
];
// Jumlah per kategori (cek silang): sewa 2.500.000, makanan 2.185.000, transport 940.000,
// tagihan 740.000, pendidikan 800.000, hiburan 545.000 — total 7.710.000.

export const BILLS = [
  { id: 'bl01', name: 'Sewa kontrakan', cat: 'sewa', amount: 2500000, due: '1 Nov 2026', paid: true },
  { id: 'bl02', name: 'Listrik PLN', cat: 'tagihan', amount: 320000, due: '10 Nov 2026', paid: true },
  { id: 'bl03', name: 'Air PDAM', cat: 'tagihan', amount: 145000, due: '12 Nov 2026', paid: true },
  { id: 'bl04', name: 'Internet rumah', cat: 'tagihan', amount: 275000, due: '15 Nov 2026', paid: true },
  { id: 'bl05', name: 'SPP anak pertama', cat: 'pendidikan', amount: 450000, due: '5 Nov 2026', paid: true },
  { id: 'bl06', name: 'Iuran RT dan keamanan', cat: 'tagihan', amount: 75000, due: '20 Nov 2026', paid: false },
  { id: 'bl07', name: 'Pulsa dan paket data', cat: 'tagihan', amount: 50000, due: '25 Nov 2026', paid: false },
  { id: 'bl08', name: 'SPP anak kedua', cat: 'pendidikan', amount: 350000, due: '5 Des 2026', paid: false },
];
// Total tagihan 4.165.000 = sudah dibayar 3.690.000 + belum dibayar 475.000.
// Tagihan yang belum dibayar memang belum tercatat sebagai transaksi pengeluaran.

export const SAVINGS_FUNDS = {
  emergency: { name: 'Dana darurat', current: 18750000, target: 29400000, note: 'Target 3x pemasukan bulanan (3 x Rp9.800.000)' },
  education: { name: 'Dana pendidikan anak', current: 4200000, target: 10000000, note: 'Untuk biaya masuk sekolah tahun depan' },
};

export const MONTHLY_REPORTS = [
  { month: 'Sep 2026', income: 9600000, spending: 7480000, savings: 1000000, remaining: 1120000,
    note: 'Pemasukan Maya lebih kecil (Rp1.600.000) karena pesanan kue sepi, tapi belanja terkendali.' },
  { month: 'Okt 2026', income: 9800000, spending: 7950000, savings: 1200000, remaining: 650000,
    note: 'Belanja naik karena servis mobil keluarga dan beli seragam baru anak.' },
  { month: 'Nov 2026', income: 9800000, spending: 7710000, savings: 1200000, remaining: 890000,
    note: 'Sewa lewat anggaran Rp50.000, tapi makanan dan tagihan di bawah anggaran.' },
];

// Template rak toples. Pangsa tiap template berjumlah 100% dari pemasukan.
// spentFrac = fraksi anggaran yang terpakai (1,00 = pas anggaran, >1 = lewat).
export const TEMPLATES = [
  {
    id: 'keluarga', name: 'Keluarga 4 orang', income: 9800000,
    desc: 'Keluarga Andi & Maya — contoh rumah tangga di situs ini.',
    shares: { sewa: 25, makanan: 25, transport: 10, tagihan: 9, pendidikan: 12, hiburan: 6, tabungan: 13 },
    // Terpakai riil November: sewa 2.500.000, makanan 2.185.000, transport 940.000,
    // tagihan 740.000, pendidikan 800.000, hiburan 545.000, tabungan 1.200.000.
    spent: { sewa: 2500000, makanan: 2185000, transport: 940000, tagihan: 740000, pendidikan: 800000, hiburan: 545000, tabungan: 1200000 },
  },
  {
    id: 'single', name: 'Single renter', income: 5500000,
    desc: 'Satu orang, ngekos di Jakarta, gaji Rp5.500.000.',
    shares: { sewa: 30, makanan: 25, transport: 12, tagihan: 8, pendidikan: 3, hiburan: 10, tabungan: 12 },
    spentFrac: { sewa: 1.0, makanan: 0.88, transport: 0.85, tagihan: 0.95, pendidikan: 0.6, hiburan: 1.1, tabungan: 1.0 },
  },
  {
    id: 'pasangan', name: 'Pasangan nabung rumah', income: 12000000,
    desc: 'Pasangan tanpa anak, fokus menabung DP rumah.',
    shares: { sewa: 20, makanan: 18, transport: 8, tagihan: 7, pendidikan: 5, hiburan: 7, tabungan: 35 },
    spentFrac: { sewa: 1.0, makanan: 0.92, transport: 0.8, tagihan: 0.9, pendidikan: 0.75, hiburan: 0.85, tabungan: 1.0 },
  },
];

// Variasi bulanan untuk fast-forward 12 bulan (deterministis, bulan 1..12).
export const FF_FACTORS = [1.0, 0.97, 1.05, 1.02, 0.94, 1.08, 1.0, 0.96, 1.03, 1.1, 0.98, 1.04];
export const FF_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

// ---- format & hitung ----
const idNum = new Intl.NumberFormat('id-ID');
export const fmtRp = (n) => 'Rp' + idNum.format(Math.round(n));
export const fmtNum = (n) => idNum.format(Math.round(n));
export const fmtPct = (x) => (Math.round(x * 10) / 10).toString().replace('.', ',') + '%';

export const sum = (xs) => xs.reduce((a, b) => a + b, 0);
export const catName = (id) => (CATEGORIES.find((c) => c.id === id) || { name: id }).name;
export const catAccent = (id) => (CATEGORIES.find((c) => c.id === id) || { accent: '#34d399' }).accent;

// Terpakai per kategori dari daftar transaksi (dipakai dashboard & anggaran).
export function spentByCategory(transactions) {
  const out = {};
  for (const c of CATEGORIES) out[c.id] = 0;
  for (const t of transactions) {
    if (t.cat === 'tabungan') continue;
    if (out[t.cat] !== undefined) out[t.cat] += t.amount;
  }
  out.tabungan = MONTHLY_SAVINGS;
  return out;
}

export function totals(incomeSources, transactions) {
  const income = sum(incomeSources.map((s) => s.amount));
  const spending = sum(transactions.map((t) => t.amount));
  const savings = MONTHLY_SAVINGS;
  return { income, spending, savings, remaining: income - spending - savings };
}
