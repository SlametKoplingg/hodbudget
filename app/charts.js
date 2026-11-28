// Grafik SVG hodbudget: donat alokasi dan batang laporan bulanan.
// Murni SVG, tanpa pustaka.

import { CATEGORIES, fmtPct, fmtRp } from './data.js';

// Donat: segmen per kategori (terpakai) + irisan "Sisa".
export function donut(segments, size = 260) {
  const total = segments.reduce((a, s) => a + s.value, 0) || 1;
  const cx = size / 2;
  const cy = size / 2;
  const r = size / 2 - 14;
  const inner = r - 34;
  let angle = -Math.PI / 2;
  const paths = [];
  for (const s of segments) {
    const frac = s.value / total;
    const a0 = angle;
    const a1 = angle + frac * Math.PI * 2;
    angle = a1;
    if (frac <= 0) continue;
    const large = frac > 0.5 ? 1 : 0;
    const x0 = cx + r * Math.cos(a0);
    const y0 = cy + r * Math.sin(a0);
    const x1 = cx + r * Math.cos(a1);
    const y1 = cy + r * Math.sin(a1);
    const xi1 = cx + inner * Math.cos(a1);
    const yi1 = cy + inner * Math.sin(a1);
    const xi0 = cx + inner * Math.cos(a0);
    const yi0 = cy + inner * Math.sin(a0);
    paths.push(
      `<path d="M ${x0.toFixed(1)} ${y0.toFixed(1)} A ${r} ${r} 0 ${large} 1 ${x1.toFixed(1)} ${y1.toFixed(1)} L ${xi1.toFixed(1)} ${yi1.toFixed(1)} A ${inner} ${inner} 0 ${large} 0 ${xi0.toFixed(1)} ${yi0.toFixed(1)} Z" fill="${s.color}"><title>${s.label}: ${fmtRp(s.value)} (${fmtPct((s.value / total) * 100)})</title></path>`,
    );
  }
  const legend = segments
    .map(
      (s) =>
        `<li><span class="dot" style="background:${s.color}"></span><span class="lg-name">${s.label}</span><span class="lg-val">${fmtRp(s.value)}</span><span class="lg-pct">${fmtPct((s.value / total) * 100)}</span></li>`,
    )
    .join('');
  return `<div class="donut-wrap">
    <svg class="donut" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="Donat alokasi anggaran">
      ${paths.join('')}
      <text x="${cx}" y="${cy - 6}" text-anchor="middle" class="donut-center-top">Total masuk</text>
      <text x="${cx}" y="${cy + 18}" text-anchor="middle" class="donut-center-num">${fmtRp(total)}</text>
    </svg>
    <ul class="legend">${legend}</ul>
  </div>`;
}

// Batang berkelompok: 3 bulan x (pemasukan, pengeluaran, tabungan).
export function monthBars(reports) {
  const W = 640;
  const H = 300;
  const padL = 64;
  const padB = 34;
  const padT = 16;
  const maxV = Math.max(...reports.map((r) => r.income)) * 1.08;
  const plotH = H - padT - padB;
  const plotW = W - padL - 16;
  const groupW = plotW / reports.length;
  const barW = Math.min(44, (groupW - 24) / 3);
  const y = (v) => padT + plotH - (v / maxV) * plotH;
  const colors = { income: '#34d399', spending: '#f59e0b', savings: '#2dd4bf' };
  let bars = '';
  let labels = '';
  reports.forEach((r, gi) => {
    const gx = padL + gi * groupW + (groupW - (barW * 3 + 12)) / 2;
    [['income', r.income], ['spending', r.spending], ['savings', r.savings]].forEach(([key, val], bi) => {
      const x = gx + bi * (barW + 6);
      const h = (val / maxV) * plotH;
      bars += `<rect x="${x.toFixed(1)}" y="${y(val).toFixed(1)}" width="${barW}" height="${h.toFixed(1)}" rx="4" fill="${colors[key]}"><title>${r.month} — ${key === 'income' ? 'Pemasukan' : key === 'spending' ? 'Pengeluaran' : 'Tabungan'}: ${fmtRp(val)}</title></rect>`;
    });
    labels += `<text x="${(padL + gi * groupW + groupW / 2).toFixed(1)}" y="${H - 10}" text-anchor="middle" class="bar-label">${r.month}</text>`;
  });
  const grid = [0.25, 0.5, 0.75, 1]
    .map((f) => {
      const gy = padT + plotH - f * plotH;
      return `<line x1="${padL}" y1="${gy.toFixed(1)}" x2="${W - 16}" y2="${gy.toFixed(1)}" class="grid-line"/><text x="${padL - 8}" y="${(gy + 4).toFixed(1)}" text-anchor="end" class="grid-label">${fmtRp(maxV * f)}</text>`;
    })
    .join('');
  return `<svg class="bars" viewBox="0 0 ${W} ${H}" role="img" aria-label="Grafik batang pemasukan, pengeluaran, dan tabungan September sampai November 2026">
    ${grid}${bars}${labels}
  </svg>
  <p class="chart-key"><span><i style="background:${colors.income}"></i>Pemasukan</span><span><i style="background:${colors.spending}"></i>Pengeluaran</span><span><i style="background:${colors.savings}"></i>Tabungan</span></p>`;
}

export { CATEGORIES };
