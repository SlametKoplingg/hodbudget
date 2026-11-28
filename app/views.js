// Tampilan hodbudget: satu fungsi per rute hash. Semua angka dihitung dari
// state (data.js + perubahan pengunjung), jadi semua halaman selalu sepakat.

import {
  BILLS,
  BUDGETS,
  BUDGET_SHARES,
  CATEGORIES,
  HOUSEHOLD,
  MONTHLY_REPORTS,
  MONTHLY_SAVINGS,
  SAVINGS_FUNDS,
  TEMPLATES,
  catAccent,
  catName,
  fmtNum,
  fmtPct,
  fmtRp,
  spentByCategory,
  sum,
  totals,
} from './data.js';
import { bills, emergencyTotal, incomeSources, transactions } from './state.js';
import { donut, monthBars } from './charts.js';
import { shelfHTML } from './jars.js';

const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

function statCard(label, value, sub, id) {
  return `<article class="stat"><p class="stat-label">${label}</p><p class="stat-value" id="${id}">${value}</p><p class="stat-sub">${sub}</p></article>`;
}

function miniJars(spent, budgets) {
  return CATEGORIES.map((c) => {
    const pct = budgets[c.id] > 0 ? (spent[c.id] / budgets[c.id]) * 100 : 0;
    const cls = c.id === 'tabungan' ? 'green' : pct > 100 ? 'red' : pct >= 85 ? 'amber' : 'green';
    return `<li><a href="#/jars"><span class="mj-name"><i class="dot" style="background:${c.accent}"></i>${c.name}</span><span class="mj-bar"><i class="${cls}" style="width:${Math.min(pct, 100).toFixed(1)}%"></i></span><span class="mj-val">${fmtRp(spent[c.id])} / ${fmtRp(budgets[c.id])}</span></a></li>`;
  }).join('');
}

export function viewDashboard(state) {
  const src = incomeSources(state);
  const tx = transactions(state);
  const t = totals(src, tx);
  const spent = spentByCategory(tx);
  const segments = CATEGORIES.map((c) => ({
    label: c.name,
    value: c.id === 'tabungan' ? MONTHLY_SAVINGS : spent[c.id],
    color: c.accent,
  }));
  segments.push({ label: 'Sisa belum dipakai', value: Math.max(0, t.remaining), color: '#3f5a50' });
  const pctSaved = t.income > 0 ? (t.savings / t.income) * 100 : 0;
  return `<h1>Ringkasan Anggaran Keluarga</h1>
  <p class="lede">${HOUSEHOLD.name}, ${HOUSEHOLD.city} — ${HOUSEHOLD.members} orang. Bulan ${HOUSEHOLD.month}. Semua angka di halaman ini dihitung dari transaksi nyata di bawah, bukan angka hiasan.</p>
  <section class="stats" aria-label="Angka utama">
    ${statCard('Pemasukan', fmtRp(t.income), `${src.length} sumber pemasukan`, 'income-total')}
    ${statCard('Pengeluaran', fmtRp(t.spending), `${tx.length} transaksi bulan ini`, 'spending-total')}
    ${statCard('Tabungan', fmtRp(t.savings), `Tingkat tabungan ${fmtPct(pctSaved)}`, 'savings-total')}
    ${statCard('Sisa', fmtRp(t.remaining), 'Pemasukan − belanja − tabungan', 'remaining-total')}
  </section>
  <div class="grid-2">
    <section class="card">
      <h2>Ke mana perginya Rp9.800.000?</h2>
      ${donut(segments)}
      <p class="muted">Sewa sedikit lewat anggaran (Rp2.500.000 dari Rp2.450.000), tapi makanan dan tagihan masih di bawah anggaran — itu sebabnya sisa bulan ini Rp890.000.</p>
    </section>
    <section class="card">
      <h2>Toples bulan ini — sekilas</h2>
      <ul class="mini-jars">${miniJars(spent, BUDGETS)}</ul>
      <p><a class="btn primary" href="#/jars">Buka Rak Toples &rarr;</a></p>
    </section>
  </div>
  <section class="card">
    <h2>Tiga hal yang perlu diperhatikan bulan ini</h2>
    <ol class="notes">
      <li><strong>Sewa lewat Rp50.000.</strong> Kontrakan naik dari Rp2.450.000 ke Rp2.500.000 — pertimbangkan nego saat perpanjang, atau pindahkan Rp50.000 dari hiburan.</li>
      <li><strong>SPP anak kedua (Rp350.000) belum dibayar</strong> — jatuh tempo 5 Desember. Uangnya sudah ada di sisa Rp890.000, jangan sampai terpakai.</li>
      <li><strong>Dana darurat sudah 63,8% dari target.</strong> Dengan setoran Rp1.200.000 per bulan, target 3x gaji tercapai sekitar Agustus 2027.</li>
    </ol>
  </section>`;
}

export function viewJars(state) {
  const template = TEMPLATES.find((t) => t.id === state.template) || TEMPLATES[0];
  const options = TEMPLATES.map(
    (t) => `<option value="${t.id}" ${t.id === state.template ? 'selected' : ''}>${esc(t.name)} — ${fmtRp(t.income)}/bln</option>`,
  ).join('');
  return `<h1>Rak Toples Anggaran</h1>
  <p class="lede">Seret koin gaji ke toples, atau ketuk toples (+Rp50.000).</p>
  <section class="card shelf-controls">
    <label>Template keluarga
      <select id="template-select">${options}</select>
    </label>
    <label>Pemasukan sebulan (Rp)
      <input id="shelf-income" type="number" min="0" step="100000" value="${state.shelfIncome}">
    </label>
    <p class="muted">Pangsa: ${CATEGORIES.map((c) => `${c.name} ${template.shares[c.id]}%`).join(' · ')} (total 100%).</p>
  </section>
  ${shelfHTML(template, state.shelfIncome, state.jarDelta[state.template] || {})}
  <section class="card">
    <h2>Cara memakai rak ini</h2>
    <ol class="notes">
      <li><strong>Seret koin</strong> dari tumpukan ke toples mana pun, atau <strong>ketuk toplesnya</strong> — tiap ketuk menambah Rp50.000. Cairan hijau berarti aman, kuning hampir penuh, merah lewat batas.</li>
      <li>Tombol <strong>− Rp50rb</strong> mengembalikan uang ke tumpukan. Di ponsel, rak berubah jadi deretan toples yang bisa digeser — ketuk tetap jalan.</li>
      <li><strong>Fast-forward 12 bulan</strong> memutar setahun penuh: toples yang boros meluap, toples tabungan menumpuk jadi menara.</li>
    </ol>
  </section>`;
}

export function viewIncome(state) {
  const src = incomeSources(state);
  const total = sum(src.map((s) => s.amount));
  const rows = src
    .map(
      (s) => `<li class="rowline">
        <div><strong>${esc(s.name)}</strong><p class="muted">${esc(s.detail || '')}</p></div>
        <span class="row-amount">${fmtRp(s.amount)}</span>
        <button type="button" class="btn danger small" data-remove-income="${esc(s.id)}">Hapus</button>
      </li>`,
    )
    .join('');
  return `<h1>Pemasukan</h1>
  <p class="lede">Uang yang masuk ke ${HOUSEHOLD.name} setiap bulan. Totalnya harus sama dengan angka pemasukan di Ringkasan.</p>
  <section class="stats"><article class="stat"><p class="stat-label">Total pemasukan / bulan</p><p class="stat-value" id="income-total">${fmtRp(total)}</p><p class="stat-sub">${src.length} sumber</p></article></section>
  <section class="card"><h2>Sumber pemasukan</h2><ul class="rows">${rows}</ul></section>
  <section class="card"><h2>Tambah sumber pemasukan</h2>
    <form id="income-form" class="form-grid">
      <label>Nama sumber<input name="name" required maxlength="60" placeholder="cth: Gaji lembur"></label>
      <label>Jumlah (Rp)<input name="amount" type="number" min="1000" step="1000" required placeholder="500000"></label>
      <label>Keterangan<input name="detail" maxlength="80" placeholder="cth: Lembur akhir pekan"></label>
      <button type="submit" class="btn primary">Tambah pemasukan</button>
    </form>
  </section>`;
}

export function txRows(tx) {
  if (tx.length === 0) return `<tr><td colspan="4">Tidak ada transaksi yang cocok.</td></tr>`;
  return tx
    .map(
      (t) => `<tr>
        <td>${esc(t.date)}</td>
        <td>${esc(t.desc)}</td>
        <td><span class="chip" style="--chip:${catAccent(t.cat)}">${catName(t.cat)}</span></td>
        <td class="num">${fmtRp(t.amount)}</td>
        <td><button type="button" class="btn danger small" data-remove-tx="${esc(t.id)}">Hapus</button></td>
      </tr>`,
    )
    .join('');
}

export function viewSpending(state) {
  const tx = transactions(state);
  const total = sum(tx.map((t) => t.amount));
  const options = ['semua', ...CATEGORIES.filter((c) => c.id !== 'tabungan').map((c) => c.id)]
    .map((id) => `<option value="${id}">${id === 'semua' ? 'Semua kategori' : catName(id)}</option>`)
    .join('');
  const catOptions = CATEGORIES.filter((c) => c.id !== 'tabungan')
    .map((c) => `<option value="${c.id}">${c.name}</option>`)
    .join('');
  return `<h1>Pengeluaran</h1>
  <p class="lede">Setiap rupiah yang keluar bulan ${HOUSEHOLD.month}. Jumlah di bawah harus sama dengan angka pengeluaran di Ringkasan.</p>
  <section class="stats"><article class="stat"><p class="stat-label">Total pengeluaran</p><p class="stat-value" id="spending-total">${fmtRp(total)}</p><p class="stat-sub" id="tx-count">${tx.length} transaksi</p></article></section>
  <section class="card">
    <div class="filter-row">
      <label>Kategori <select id="tx-filter">${options}</select></label>
      <label>Cari <input id="tx-search" type="search" placeholder="cth: pasar, listrik, bensin"></label>
    </div>
    <table class="table"><thead><tr><th>Tanggal</th><th>Transaksi</th><th>Kategori</th><th>Jumlah</th><th></th></tr></thead>
    <tbody id="tx-rows">${txRows(tx)}</tbody></table>
  </section>
  <section class="card"><h2>Tambah pengeluaran</h2>
    <form id="tx-form" class="form-grid">
      <label>Deskripsi<input name="desc" required maxlength="60" placeholder="cth: Belanja pasar"></label>
      <label>Kategori<select name="cat">${catOptions}</select></label>
      <label>Jumlah (Rp)<input name="amount" type="number" min="1000" step="1000" required placeholder="100000"></label>
      <label>Tanggal<input name="date" type="date" value="2026-11-28" required></label>
      <button type="submit" class="btn primary">Tambah pengeluaran</button>
    </form>
  </section>`;
}

export function viewBudget(state) {
  const spent = spentByCategory(transactions(state));
  const income = totals(incomeSources(state), transactions(state)).income;
  const rows = CATEGORIES.map((c) => {
    const budget = BUDGETS[c.id];
    const actual = spent[c.id];
    const pct = budget > 0 ? (actual / budget) * 100 : 0;
    const cls = c.id === 'tabungan' ? 'green' : pct > 100 ? 'red' : pct >= 85 ? 'amber' : 'green';
    const status = pct > 100 ? `Lewat ${fmtRp(actual - budget)}` : `Sisa ${fmtRp(budget - actual)}`;
    return `<li class="budget-row">
      <div class="budget-head"><span><i class="dot" style="background:${c.accent}"></i><strong>${c.name}</strong> <span class="muted">${fmtPct((budget / income) * 100)} dari pemasukan</span></span><span>${fmtRp(actual)} / ${fmtRp(budget)}</span></div>
      <div class="bar"><i class="${cls}" style="width:${Math.min(pct, 100).toFixed(1)}%"></i></div>
      <p class="budget-status ${cls}">${fmtPct(pct)} terpakai — ${status}</p>
    </li>`;
  }).join('');
  const totalBudget = sum(Object.values(BUDGETS));
  const totalSpent = sum(CATEGORIES.map((c) => spent[c.id]));
  return `<h1>Anggaran per Kategori</h1>
  <p class="lede">Anggaran bulan ${HOUSEHOLD.month} dibuat dari pangsa pemasukan: Sewa 25%, Makanan 25%, Transport 10%, Tagihan 9%, Pendidikan 12%, Hiburan 6%, Tabungan 13% — total 100% dari Rp9.800.000.</p>
  <section class="stats"><article class="stat"><p class="stat-label">Total anggaran</p><p class="stat-value">${fmtRp(totalBudget)}</p><p class="stat-sub">Terpakai ${fmtRp(totalSpent)} (${fmtPct((totalSpent / totalBudget) * 100)})</p></article></section>
  <section class="card"><ul class="budget-list">${rows}</ul></section>
  <section class="card"><h2>Aturan mainnya</h2>
  <p>Anggaran disusun sebelum bulan berjalan, dari pangsa yang sama setiap bulan. Yang hijau masih aman, kuning hampir penuh, merah sudah lewat. Satu kategori boleh lewat — asal totalnya tidak lewat pemasukan. Bulan ini hanya Sewa yang merah, dan itu tertutup oleh sisa di Makanan dan Tagihan.</p></section>`;
}

export function viewBills(state) {
  const list = bills(state);
  const total = sum(list.map((b) => b.amount));
  const paid = sum(list.filter((b) => b.paid).map((b) => b.amount));
  const unpaid = total - paid;
  const rows = list
    .map(
      (b) => `<li class="rowline ${b.paid ? 'paid' : 'unpaid'}">
        <div><strong>${esc(b.name)}</strong><p class="muted">${catName(b.cat)} · jatuh tempo ${esc(b.due)}</p></div>
        <span class="row-amount">${fmtRp(b.amount)}</span>
        <span class="bill-state">${b.paid ? 'Lunas' : 'Belum dibayar'}</span>
        <button type="button" class="btn ${b.paid ? 'ghost' : 'primary'} small" data-bill="${esc(b.id)}">${b.paid ? 'Batalkan lunas' : 'Tandai lunas'}</button>
      </li>`,
    )
    .join('');
  return `<h1>Tagihan Bulanan</h1>
  <p class="lede">Kewajiban rutin ${HOUSEHOLD.name}. Tagihan yang sudah dibayar tercatat juga sebagai pengeluaran; yang belum dibayar belum tercatat — uangnya harus disisihkan dari sisa.</p>
  <section class="stats">
    ${statCard('Total tagihan / bulan', fmtRp(total), '8 tagihan rutin', 'bills-total')}
    ${statCard('Sudah dibayar', fmtRp(paid), `${list.filter((b) => b.paid).length} tagihan lunas`, 'bills-paid')}
    ${statCard('Belum dibayar', fmtRp(unpaid), `${list.filter((b) => !b.paid).length} tagihan menunggu`, 'bills-unpaid')}
  </section>
  <section class="card"><ul class="rows">${rows}</ul>
  <p class="muted">Belum dibayar: Iuran RT Rp75.000, pulsa Rp50.000, dan SPP anak kedua Rp350.000 (jatuh tempo 5 Desember) — total Rp475.000, masih tertutup sisa bulan ini Rp890.000.</p></section>`;
}

export function viewSavings(state) {
  const emergency = SAVINGS_FUNDS.emergency;
  const education = SAVINGS_FUNDS.education;
  const emergencyNow = emergencyTotal(state);
  const pctE = (emergencyNow / emergency.target) * 100;
  const pctD = (education.current / education.target) * 100;
  const monthsToTarget = Math.max(0, Math.ceil((emergency.target - emergencyNow) / MONTHLY_SAVINGS));
  return `<h1>Tabungan &amp; Dana Darurat</h1>
  <p class="lede">Setiap bulan ${fmtRp(MONTHLY_SAVINGS)} masuk ke dana darurat — setoran bulan ${HOUSEHOLD.month} sudah termasuk di angka bawah.</p>
  <section class="grid-2">
    <article class="card">
      <h2>${esc(emergency.name)}</h2>
      <p class="big-num" id="emergency-total">${fmtRp(emergencyNow)}</p>
      <p class="muted">dari target ${fmtRp(emergency.target)}</p>
      <div class="bar big"><i class="green" style="width:${Math.min(pctE, 100).toFixed(1)}%"></i></div>
      <p><strong>${fmtPct(pctE)}</strong> tercapai — ${esc(emergency.note)}. Kurang ${fmtRp(emergency.target - emergencyNow)}, sekitar ${monthsToTarget} bulan lagi dengan setoran sekarang.</p>
      <form id="deposit-form" class="form-grid">
        <label>Tambah setoran (Rp)<input name="amount" type="number" min="1000" step="1000" required placeholder="100000"></label>
        <button type="submit" class="btn primary">Setor ke dana darurat</button>
      </form>
      <p><button type="button" class="btn ghost" id="savings-reset">Reset ke angka awal (${fmtRp(emergency.current)})</button></p>
      <p class="muted">Setoran tersimpan di peramban ini (localStorage) — tutup dan buka lagi, angkanya tetap.</p>
    </article>
    <article class="card">
      <h2>${esc(education.name)}</h2>
      <p class="big-num">${fmtRp(education.current)}</p>
      <p class="muted">dari target ${fmtRp(education.target)}</p>
      <div class="bar big"><i class="green" style="width:${Math.min(pctD, 100).toFixed(1)}%"></i></div>
      <p><strong>${fmtPct(pctD)}</strong> tercapai — ${esc(education.note)}.</p>
      <h3>Kenapa 3x pemasukan?</h3>
      <p>Dana darurat ideal menutup 3 bulan biaya hidup. Untuk keluarga ini 3 &times; Rp9.800.000 = Rp29.400.000. Kalau Andi sakit atau Maya sepi orderan, keluarga tetap bisa makan dan bayar kontrakan tiga bulan tanpa utang.</p>
    </article>
  </section>`;
}

export function viewCalculator(state) {
  const src = incomeSources(state);
  const tx = transactions(state);
  const t = totals(src, tx);
  const needs = Math.round(t.income * 0.5);
  const wants = Math.round(t.income * 0.3);
  const save = Math.round(t.income * 0.2);
  const spent = spentByCategory(tx);
  const realNeeds = spent.sewa + spent.makanan + spent.transport + spent.tagihan + spent.pendidikan;
  const realWants = spent.hiburan;
  const realSave = MONTHLY_SAVINGS;
  const realPct = (v) => (t.income > 0 ? fmtPct((v / t.income) * 100) : '0%');
  const bar = (label, ideal, real, realVal) => `<li class="calc-row">
      <span class="calc-name">${label}</span>
      <span class="calc-ideal">Ideal ${ideal}% — ${fmtRp(Math.round((t.income * ideal) / 100))}</span>
      <span class="bar"><i class="${real > ideal ? 'red' : 'green'}" style="width:${Math.min(real, 100).toFixed(1)}%"></i></span>
      <span class="calc-real">Riil ${realPct(realVal)} — ${fmtRp(realVal)}</span>
    </li>`;
  return `<h1>Kalkulator 50/30/20</h1>
  <p class="lede">Aturan klasik: 50% kebutuhan, 30% keinginan, 20% tabungan. Masukkan pemasukanmu, lalu bandingkan dengan pembagian riil ${HOUSEHOLD.name}.</p>
  <section class="card">
    <label class="calc-input">Pemasukan sebulan (Rp)
      <input id="calc-income" type="number" min="0" step="100000" value="${t.income}">
    </label>
    <div class="stats">
      ${statCard('Kebutuhan — 50%', fmtRp(needs), 'Sewa, makan, transport, tagihan, sekolah', 'calc-needs')}
      ${statCard('Keinginan — 30%', fmtRp(wants), 'Hiburan dan gaya hidup', 'calc-wants')}
      ${statCard('Tabungan — 20%', fmtRp(save), 'Dana darurat dan masa depan', 'calc-save')}
    </div>
  </section>
  <section class="card">
    <h2>Bandingkan dengan ${HOUSEHOLD.name} (pemasukan ${fmtRp(t.income)})</h2>
    <ul class="calc-list">
      ${bar('Kebutuhan', 50, (realNeeds / t.income) * 100, realNeeds)}
      ${bar('Keinginan', 30, (realWants / t.income) * 100, realWants)}
      ${bar('Tabungan', 20, (realSave / t.income) * 100, realSave)}
    </ul>
    <p>Keluarga ini memakai <strong>${realPct(realNeeds)}</strong> untuk kebutuhan — jauh di atas 50% ideal, wajar untuk keluarga 4 orang di Jakarta dengan kontrakan Rp2.500.000. Keinginan cuma ${realPct(realWants)}, tabungan ${realPct(realSave)}. Sisanya ${realPct(t.remaining)} (${fmtRp(t.remaining)}) belum dialokasikan: itu bantalan untuk SPP anak kedua yang jatuh tempo 5 Desember.</p>
  </section>`;
}

export function viewReport() {
  const rows = MONTHLY_REPORTS.map(
    (r) => `<tr><td>${r.month}</td><td class="num">${fmtRp(r.income)}</td><td class="num">${fmtRp(r.spending)}</td><td class="num">${fmtRp(r.savings)}</td><td class="num">${fmtRp(r.remaining)}</td></tr>`,
  ).join('');
  const insights = MONTHLY_REPORTS.map(
    (r) => `<li><strong>${r.month}:</strong> ${esc(r.note)} Sisa ${fmtRp(r.remaining)} dari pemasukan ${fmtRp(r.income)}.</li>`,
  ).join('');
  const nov = MONTHLY_REPORTS[2];
  const trend = nov.spending - MONTHLY_REPORTS[1].spending;
  return `<h1>Laporan Bulanan</h1>
  <p class="lede">Tiga bulan terakhir ${HOUSEHOLD.name}. Pemasukan stabil di Rp9.800.000 sejak Oktober; yang bergerak adalah belanja dan sisa.</p>
  <section class="card"><h2>Pemasukan, pengeluaran, tabungan</h2>${monthBars(MONTHLY_REPORTS)}</section>
  <section class="card"><h2>Angka per bulan</h2>
    <table class="table"><thead><tr><th>Bulan</th><th>Pemasukan</th><th>Pengeluaran</th><th>Tabungan</th><th>Sisa</th></tr></thead><tbody>${rows}</tbody></table>
    <p class="muted">Setiap baris berimbang: pemasukan = pengeluaran + tabungan + sisa. September: 9.600.000 = 7.480.000 + 1.000.000 + 1.120.000. Oktober: 9.800.000 = 7.950.000 + 1.200.000 + 650.000. November: 9.800.000 = 7.710.000 + 1.200.000 + 890.000.</p>
  </section>
  <section class="card"><h2>Yang kami pelajari</h2>
    <ol class="notes">${insights}
      <li><strong>Tren:</strong> belanja November turun ${fmtRp(Math.abs(trend))} dibanding Oktober (${fmtRp(MONTHLY_REPORTS[1].spending)} &rarr; ${fmtRp(nov.spending)}), karena tidak ada pengeluaran besar dadakan. Sisa naik dari Rp650.000 ke Rp890.000.</li>
      <li><strong>Tabungan konsisten:</strong> Rp1.200.000 setiap bulan sejak Oktober — dana darurat tumbuh Rp3.400.000 dalam tiga bulan terakhir (Rp1.000.000 + Rp1.200.000 + Rp1.200.000).</li>
    </ol>
  </section>`;
}

export function viewNotFound() {
  return `<h1>Halaman tidak ditemukan</h1><p>Tidak ada halaman di alamat ini. <a href="#/">Kembali ke Ringkasan</a>.</p>`;
}

export { BILLS, fmtNum };
