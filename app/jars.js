// Rak Toples — fitur utama hodbudget: anggaran sebulan sebagai rak kayu berisi
// toples kaca. Koin diseret dari tumpukan gaji ke toples, atau toples diketuk
// untuk menambah Rp50.000. Cairan hijau -> kuning -> merah, dan toples yang
// lewat batas meluap merah. Murni HTML/CSS/SVG + JS vanilla.

import { CATEGORIES, FF_FACTORS, FF_MONTHS, TEMPLATES, fmtPct, fmtRp } from './data.js';

export const COIN_VALUE = 50000;

export function getTemplate(id) {
  return TEMPLATES.find((t) => t.id === id) || TEMPLATES[0];
}

// Model rak untuk satu template + satu pemasukan: anggaran (allotted) dari pangsa,
// terpakai (spent) dari angka riil template yang diskalakan ke pemasukan itu.
export function shelfModel(template, income) {
  const scale = income / template.income;
  const allotted = {};
  const spent = {};
  for (const c of CATEGORIES) {
    allotted[c.id] = Math.round((income * template.shares[c.id]) / 100 / 1000) * 1000;
    if (template.spent) {
      spent[c.id] = Math.round((template.spent[c.id] * scale) / 1000) * 1000;
    } else {
      spent[c.id] = Math.round((allotted[c.id] * template.spentFrac[c.id]) / 1000) * 1000;
    }
  }
  return { allotted, spent };
}

export function filledAmounts(model, deltas) {
  const out = {};
  for (const c of CATEGORIES) out[c.id] = Math.max(0, model.spent[c.id] + (deltas[c.id] || 0));
  return out;
}

// Warna cairan menurut keterisian. Toples tabungan selalu hijau zamrud:
// mengisinya adalah hal baik, bukan beban.
export function jarColor(pct, catId) {
  if (catId === 'tabungan') return { liquid: '#10b981', deep: '#059669', label: 'hijau' };
  if (pct < 0.85) return { liquid: '#34d399', deep: '#059669', label: 'hijau' };
  if (pct <= 1) return { liquid: '#fbbf24', deep: '#d97706', label: 'kuning' };
  return { liquid: '#ef4444', deep: '#b91c1c', label: 'merah' };
}

export function shelfSummary(income, filled) {
  const totalFilled = Object.values(filled).reduce((a, b) => a + b, 0);
  const unallocated = income - totalFilled;
  const savingsRate = income > 0 ? (filled.tabungan / income) * 100 : 0;
  return { totalFilled, unallocated, savingsRate };
}

function jarHTML(cat, allotted, filled) {
  const pct = allotted > 0 ? filled / allotted : 0;
  const color = jarColor(pct, cat.id);
  const height = Math.min(pct, 1.12) * 100;
  const over = pct > 1;
  const status = over
    ? `LEWAT ${fmtRp(filled - allotted)}`
    : pct >= 0.85
      ? 'Hampir penuh'
      : 'Aman';
  const sub = over ? status : `${status} · ${fmtRp(allotted - filled)}`;
  const subCls = over ? 'bad' : pct >= 0.85 ? 'warn' : 'ok';
  return `<div class="jar ${over ? 'over' : ''} ${cat.id === 'tabungan' ? 'savings' : ''}" data-cat="${cat.id}" tabindex="0" role="button" aria-label="Toples ${cat.name}, terisi ${fmtRp(filled)} dari ${fmtRp(allotted)}">
    <div class="jar-lid"></div>
    <div class="jar-glass">
      <div class="liquid" style="height:${height.toFixed(1)}%;background:linear-gradient(180deg, ${color.liquid}, ${color.deep})">
        <svg class="wave" viewBox="0 0 120 10" preserveAspectRatio="none" aria-hidden="true"><path d="M0 5 Q 15 0 30 5 T 60 5 T 90 5 T 120 5 V 10 H 0 Z" fill="${color.liquid}"/></svg>
      </div>
      <div class="jar-target" style="bottom:${Math.min(100, 100).toFixed(1)}%" title="Batas anggaran"></div>
      <span class="jar-pct">${fmtPct(pct * 100)}</span>
      ${over ? '<span class="jar-spill" aria-hidden="true"></span>' : ''}
    </div>
    <div class="jar-label">
      <span class="jar-name"><i class="dot" style="background:${cat.accent}"></i>${cat.name}</span>
      <span class="jar-amount">${fmtRp(filled)}</span>
      <span class="jar-budget">dari ${fmtRp(allotted)}</span>
      <span class="jar-sub ${subCls}">${sub}</span>
    </div>
    <div class="jar-actions">
      <button type="button" class="jar-btn jar-minus" data-cat="${cat.id}" data-delta="-${COIN_VALUE}" aria-label="Kurangi ${cat.name} Rp50.000">− 50rb</button>
      <button type="button" class="jar-btn jar-plus" data-cat="${cat.id}" data-delta="${COIN_VALUE}" aria-label="Tambah ${cat.name} Rp50.000">+ 50rb</button>
    </div>
  </div>`;
}

function coinPileHTML(pile) {
  const coins = Math.min(48, Math.floor(pile / COIN_VALUE));
  const coinEls = Array.from({ length: coins }, (_, i) => {
    const x = (i * 37) % 3;
    const y = Math.floor(i / 3) % 4;
    return `<span class="coin" data-coin="1" style="--cx:${x * 8}px;--cy:${-y * 4}px" title="Koin Rp50.000 — seret ke toples">50rb</span>`;
  }).join('');
  return `<div class="coin-pile" id="coin-pile">
    <div class="pile-coins">${coinEls || '<span class="pile-empty">Tumpukan kosong — semua gaji sudah masuk toples.</span>'}</div>
    <p class="pile-caption">Tumpukan gaji: <strong id="pile-amount">${fmtRp(pile)}</strong> (${Math.floor(pile / COIN_VALUE)} koin @ Rp50.000). Seret koin ke toples, atau ketuk toples.</p>
  </div>`;
}

export function shelfHTML(template, income, deltas) {
  const model = shelfModel(template, income);
  const filled = filledAmounts(model, deltas);
  const summary = shelfSummary(income, filled);
  const jars = CATEGORIES.map((c) => jarHTML(c, model.allotted[c.id], filled[c.id])).join('');
  return `<section class="shelf-section" id="shelf-section" aria-label="Rak toples anggaran">
    <div class="shelf-head">
      <h2>Rak Toples ${template.name} — ${fmtRp(income)}/bln</h2>
      <button type="button" class="btn ghost" id="shelf-reset">Kosongkan perubahan</button>
    </div>
    ${coinPileHTML(summary.unallocated)}
    <div class="shelf" id="shelf">${jars}</div>
    <div class="shelf-plank" aria-hidden="true"></div>
    <p class="ribbon" id="shelf-ribbon">Belum dialokasikan: <strong>${fmtRp(summary.unallocated)}</strong> &bull; Tingkat tabungan: <strong>${fmtPct(summary.savingsRate)}</strong> &bull; Total di toples: <strong>${fmtRp(summary.totalFilled)}</strong></p>
    <div class="ff-panel" id="ff-panel">
      <div class="ff-controls">
        <button type="button" class="btn primary" id="ff-start">Fast-forward 12 bulan</button>
        <span class="ff-month" id="ff-month" aria-live="polite">Belum diputar — tekan tombol untuk melihat setahun penuh.</span>
      </div>
      <div class="ff-tower" id="ff-tower" aria-label="Menara tabungan setahun"></div>
      <div class="ff-summary" id="ff-summary" hidden></div>
    </div>
  </section>`;
}

// ---- interaksi: dipasang sekali setelah halaman rak dirender ----
export function attachShelf(root, state, save, rerender) {
  const section = root.querySelector('#shelf-section');
  if (!section) return;
  const template = getTemplate(state.template);
  const income = state.shelfIncome;
  const deltas = (state.jarDelta[state.template] = state.jarDelta[state.template] || {});

  function refresh() {
    const model = shelfModel(template, income);
    const filled = filledAmounts(model, deltas);
    const summary = shelfSummary(income, filled);
    for (const c of CATEGORIES) {
      const jar = section.querySelector(`.jar[data-cat="${c.id}"]`);
      if (!jar) continue;
      const pct = model.allotted[c.id] > 0 ? filled[c.id] / model.allotted[c.id] : 0;
      const color = jarColor(pct, c.id);
      const liquid = jar.querySelector('.liquid');
      liquid.style.height = `${(Math.min(pct, 1.12) * 100).toFixed(1)}%`;
      liquid.style.background = `linear-gradient(180deg, ${color.liquid}, ${color.deep})`;
      const wave = liquid.querySelector('.wave path');
      if (wave) wave.setAttribute('fill', color.liquid);
      jar.querySelector('.jar-pct').textContent = fmtPct(pct * 100);
      const amount = jar.querySelector('.jar-amount');
      amount.textContent = fmtRp(filled[c.id]);
      jar.querySelector('.jar-budget').textContent = `dari ${fmtRp(model.allotted[c.id])}`;
      const status = jar.querySelector('.jar-sub');
      const over = pct > 1;
      jar.classList.toggle('over', over);
      status.className = `jar-sub ${over ? 'bad' : pct >= 0.85 ? 'warn' : 'ok'}`;
      status.textContent = over
        ? `LEWAT ${fmtRp(filled[c.id] - model.allotted[c.id])}`
        : `${pct >= 0.85 ? 'Hampir penuh' : 'Aman'} · ${fmtRp(model.allotted[c.id] - filled[c.id])}`;
      let spill = jar.querySelector('.jar-spill');
      if (over && !spill) {
        spill = document.createElement('span');
        spill.className = 'jar-spill';
        spill.setAttribute('aria-hidden', 'true');
        jar.querySelector('.jar-glass').appendChild(spill);
      } else if (!over && spill) {
        spill.remove();
      }
    }
    const pile = section.querySelector('#coin-pile');
    if (pile) {
      pile.outerHTML = coinPileHTML(summary.unallocated);
      bindCoins();
    }
    const ribbon = section.querySelector('#shelf-ribbon');
    if (ribbon) {
      ribbon.innerHTML = `Belum dialokasikan: <strong>${fmtRp(summary.unallocated)}</strong> &bull; Tingkat tabungan: <strong>${fmtPct(summary.savingsRate)}</strong> &bull; Total di toples: <strong>${fmtRp(summary.totalFilled)}</strong>`;
    }
    save();
  }

  function addToJar(catId, amount) {
    if (ffTimer) return false;
    const model = shelfModel(template, income);
    const filled = filledAmounts(model, deltas);
    const summary = shelfSummary(income, filled);
    if (amount > 0 && summary.unallocated < COIN_VALUE) return false;
    const next = filled[catId] + amount;
    if (next < 0) return false;
    deltas[catId] = (deltas[catId] || 0) + amount;
    refresh();
    return true;
  }

  // Ketuk toples = tambah Rp50.000; tombol + / − menyesuaikan.
  section.querySelectorAll('.jar').forEach((jar) => {
    jar.addEventListener('click', (e) => {
      if (e.target.closest('.jar-btn')) return;
      addToJar(jar.dataset.cat, COIN_VALUE);
    });
    jar.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        addToJar(jar.dataset.cat, COIN_VALUE);
      }
    });
  });
  section.querySelectorAll('.jar-btn').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      addToJar(btn.dataset.cat, Number(btn.dataset.delta));
    });
  });
  const resetBtn = section.querySelector('#shelf-reset');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      for (const k of Object.keys(deltas)) delete deltas[k];
      refresh();
    });
  }

  // Seret koin: pointer events, hantu koin mengikuti jari/kursor.
  let ghost = null;
  let dragCat = null;
  function bindCoins() {
    section.querySelectorAll('.coin').forEach((coin) => {
      coin.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        ghost = document.createElement('span');
        ghost.className = 'coin ghost';
        ghost.textContent = '50rb';
        document.body.appendChild(ghost);
        moveGhost(e.clientX, e.clientY);
        const move = (ev) => {
          moveGhost(ev.clientX, ev.clientY);
          const el = document.elementFromPoint(ev.clientX, ev.clientY);
          const jar = el ? el.closest('.jar') : null;
          dragCat = jar ? jar.dataset.cat : null;
          section.querySelectorAll('.jar').forEach((j) => j.classList.toggle('drop-target', j.dataset.cat === dragCat));
        };
        const up = (ev) => {
          window.removeEventListener('pointermove', move);
          window.removeEventListener('pointerup', up);
          if (ghost) ghost.remove();
          ghost = null;
          section.querySelectorAll('.jar').forEach((j) => j.classList.remove('drop-target'));
          if (dragCat) addToJar(dragCat, COIN_VALUE);
          dragCat = null;
        };
        window.addEventListener('pointermove', move);
        window.addEventListener('pointerup', up);
      });
    });
  }
  function moveGhost(x, y) {
    if (ghost) {
      ghost.style.left = `${x - 24}px`;
      ghost.style.top = `${y - 24}px`;
    }
  }
  bindCoins();

  // Fast-forward 12 bulan.
  const ffBtn = section.querySelector('#ff-start');
  const ffMonth = section.querySelector('#ff-month');
  const ffTower = section.querySelector('#ff-tower');
  const ffSummary = section.querySelector('#ff-summary');
  let ffTimer = null;
  if (ffBtn) {
    ffBtn.addEventListener('click', () => {
      if (ffTimer) return;
      ffBtn.disabled = true;
      ffSummary.hidden = true;
      ffSummary.innerHTML = '';
      ffTower.innerHTML = '';
      const model = shelfModel(template, income);
      const base = filledAmounts(model, deltas);
      let month = 0;
      let totalSaved = 0;
      let totalOverspent = 0;
      let monthsOver = 0;
      const towerBase = base.tabungan;
      ffTimer = window.setInterval(() => {
        if (month >= 12) {
          window.clearInterval(ffTimer);
          ffTimer = null;
          ffBtn.disabled = false;
          ffBtn.textContent = 'Putar lagi 12 bulan';
          ffMonth.textContent = 'Setahun selesai — ringkasan di bawah.';
          ffSummary.hidden = false;
          ffSummary.innerHTML = `<h3>Ringkasan setahun (${template.name})</h3>
            <p>Total ditabung: <strong>${fmtRp(totalSaved)}</strong> &bull; Total lewat anggaran: <strong>${fmtRp(totalOverspent)}</strong> &bull; Bulan yang lewat anggaran: <strong>${monthsOver} dari 12</strong></p>
            <p class="muted">Simulasi memakai pola belanja template ini. Bulan yang lewat anggaran paling sering karena sewa dan hiburan — menara tabungan di atas tetap tumbuh tiap bulan.</p>
            <button type="button" class="btn ghost" id="ff-back">Kembali ke bulan November</button>`;
          const back = ffSummary.querySelector('#ff-back');
          if (back) back.addEventListener('click', () => rerender());
          refresh();
          return;
        }
        const f = FF_FACTORS[month];
        let monthOver = false;
        let monthSaved = 0;
        for (const c of CATEGORIES) {
          const jar = section.querySelector(`.jar[data-cat="${c.id}"]`);
          if (!jar) continue;
          let val;
          if (c.id === 'tabungan') {
            monthSaved = Math.round((base.tabungan * f) / 1000) * 1000;
            totalSaved += monthSaved;
            val = towerBase + totalSaved;
          } else {
            val = Math.round((base[c.id] * f) / 1000) * 1000;
            const over = val - model.allotted[c.id];
            if (over > 0) {
              totalOverspent += over;
              monthOver = true;
            }
          }
          const pct = model.allotted[c.id] > 0 ? val / model.allotted[c.id] : 0;
          const color = jarColor(pct, c.id);
          const liquid = jar.querySelector('.liquid');
          liquid.style.height = `${(Math.min(pct, 1.12) * 100).toFixed(1)}%`;
          liquid.style.background = `linear-gradient(180deg, ${color.liquid}, ${color.deep})`;
          jar.querySelector('.jar-pct').textContent = fmtPct(pct * 100);
          jar.querySelector('.jar-amount').textContent = fmtRp(val);
          jar.querySelector('.jar-budget').textContent = `dari ${fmtRp(model.allotted[c.id])}`;
          jar.classList.toggle('over', pct > 1);
        }
        if (monthOver) monthsOver += 1;
        const layer = document.createElement('div');
        layer.className = 'tower-layer';
        layer.style.width = `${Math.max(18, Math.min(100, (monthSaved / (model.allotted.tabungan || 1)) * 100))}%`;
        layer.title = `${FF_MONTHS[month]}: ${fmtRp(monthSaved)}`;
        layer.textContent = `${FF_MONTHS[month]} · ${fmtRp(monthSaved)}`;
        ffTower.appendChild(layer);
        ffMonth.textContent = `Bulan ${month + 1} / 12 — ${FF_MONTHS[month]}: ditabung ${fmtRp(monthSaved)}, total tabungan ${fmtRp(towerBase + totalSaved)}.`;
        month += 1;
      }, 650);
    });
  }
}
