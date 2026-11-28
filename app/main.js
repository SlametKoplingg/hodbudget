// Router + kabel interaksi hodbudget. Sembilan rute hash, semua kontrol hidup:
// tambah/hapus pemasukan & pengeluaran, filter & cari, tandai tagihan lunas,
// setor tabungan, kalkulator, template & isi toples.

import { CATEGORIES, INCOME_SOURCES, TRANSACTIONS, fmtRp, sum, totals } from './data.js';
import { bills, incomeSources, loadState, resetState, saveState, transactions } from './state.js';
import {
  txRows,
  viewBudget,
  viewBills,
  viewCalculator,
  viewDashboard,
  viewIncome,
  viewJars,
  viewNotFound,
  viewReport,
  viewSavings,
  viewSpending,
} from './views.js';
import { attachShelf, getTemplate } from './jars.js';

const app = document.getElementById('app');
let state = loadState();
let uidCounter = 0;
const uid = (prefix) => `${prefix}-${Date.now().toString(36)}-${(uidCounter += 1)}`;

const ROUTES = {
  '': viewDashboard,
  jars: viewJars,
  pemasukan: viewIncome,
  pengeluaran: viewSpending,
  anggaran: viewBudget,
  tagihan: viewBills,
  tabungan: viewSavings,
  kalkulator: viewCalculator,
  laporan: viewReport,
};

function currentRoute() {
  const m = location.hash.match(/^#\/([a-z]*)/);
  return m ? m[1] : '';
}

function render() {
  window.__shotReady = false;
  const route = currentRoute();
  const view = ROUTES[route] || viewNotFound;
  app.innerHTML = view(state);
  document.querySelectorAll('nav a').forEach((a) => {
    a.classList.toggle('active', a.getAttribute('href') === `#/${route}`);
  });
  wire(route);
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

function rerender() {
  render();
}

function wire(route) {
  if (route === 'jars') wireJars();
  if (route === 'pemasukan') wireIncome();
  if (route === 'pengeluaran') wireSpending();
  if (route === 'tagihan') wireBills();
  if (route === 'tabungan') wireSavings();
  if (route === 'kalkulator') wireCalculator();
}

function wireJars() {
  const select = document.getElementById('template-select');
  if (select) {
    select.addEventListener('change', () => {
      const t = getTemplate(select.value);
      state.template = t.id;
      state.shelfIncome = t.income;
      state.jarDelta[t.id] = state.jarDelta[t.id] || {};
      saveState(state);
      rerender();
    });
  }
  const incomeInput = document.getElementById('shelf-income');
  if (incomeInput) {
    incomeInput.addEventListener('change', () => {
      const v = Math.max(0, Math.round(Number(incomeInput.value) || 0));
      state.shelfIncome = v;
      saveState(state);
      rerender();
    });
  }
  attachShelf(app, state, () => saveState(state), rerender);
}

function wireIncome() {
  const form = document.getElementById('income-form');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const data = new FormData(form);
      const name = String(data.get('name') || '').trim();
      const amount = Math.round(Number(data.get('amount')) || 0);
      if (!name || amount <= 0) return;
      state.incomeExtra.push({ id: uid('inc'), name, detail: String(data.get('detail') || '').trim(), amount });
      saveState(state);
      rerender();
    });
  }
  app.querySelectorAll('[data-remove-income]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.removeIncome;
      const wasExtra = state.incomeExtra.some((s) => s.id === id);
      state.incomeExtra = state.incomeExtra.filter((s) => s.id !== id);
      if (!wasExtra && INCOME_SOURCES.some((s) => s.id === id) && !state.incomeRemoved.includes(id)) {
        state.incomeRemoved.push(id);
      }
      saveState(state);
      rerender();
    });
  });
}

function wireSpending() {
  const filter = document.getElementById('tx-filter');
  const search = document.getElementById('tx-search');
  const rowsEl = document.getElementById('tx-rows');
  const totalEl = document.getElementById('spending-total');
  const countEl = document.getElementById('tx-count');
  function applyFilter() {
    const cat = filter ? filter.value : 'semua';
    const q = search ? search.value.trim().toLowerCase() : '';
    const all = transactions(state);
    const shown = all.filter(
      (t) =>
        (cat === 'semua' || t.cat === cat) &&
        (q === '' || t.desc.toLowerCase().includes(q) || t.date.includes(q)),
    );
    if (rowsEl) rowsEl.innerHTML = txRows(shown);
    if (totalEl) totalEl.textContent = fmtRp(sum(all.map((t) => t.amount)));
    if (countEl) countEl.textContent = `${shown.length} transaksi (dari ${all.length})`;
  }
  if (filter) filter.addEventListener('change', applyFilter);
  if (search) search.addEventListener('input', applyFilter);
  const form = document.getElementById('tx-form');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const data = new FormData(form);
      const desc = String(data.get('desc') || '').trim();
      const amount = Math.round(Number(data.get('amount')) || 0);
      const cat = String(data.get('cat') || 'makanan');
      const date = String(data.get('date') || '2026-11-28');
      if (!desc || amount <= 0) return;
      state.txExtra.push({ id: uid('tx'), date, desc, cat, amount });
      saveState(state);
      rerender();
    });
  }
  app.querySelectorAll('[data-remove-tx]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.removeTx;
      const wasExtra = state.txExtra.some((t) => t.id === id);
      state.txExtra = state.txExtra.filter((t) => t.id !== id);
      if (!wasExtra && TRANSACTIONS.some((t) => t.id === id) && !state.txRemoved.includes(id)) {
        state.txRemoved.push(id);
      }
      saveState(state);
      rerender();
    });
  });
}

function wireBills() {
  app.querySelectorAll('[data-bill]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.bill;
      const current = bills(state).find((b) => b.id === id);
      if (!current) return;
      state.billsPaid[id] = !current.paid;
      saveState(state);
      rerender();
    });
  });
}

function wireSavings() {
  const form = document.getElementById('deposit-form');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const data = new FormData(form);
      const amount = Math.round(Number(data.get('amount')) || 0);
      if (amount <= 0) return;
      state.savingsExtra += amount;
      saveState(state);
      rerender();
    });
  }
  const resetBtn = document.getElementById('savings-reset');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      state.savingsExtra = 0;
      saveState(state);
      rerender();
    });
  }
}

function wireCalculator() {
  const input = document.getElementById('calc-income');
  if (!input) return;
  input.addEventListener('input', () => {
    const income = Math.max(0, Math.round(Number(input.value) || 0));
    const needs = document.getElementById('calc-needs');
    const wants = document.getElementById('calc-wants');
    const save = document.getElementById('calc-save');
    if (needs) needs.textContent = fmtRp(Math.round(income * 0.5));
    if (wants) wants.textContent = fmtRp(Math.round(income * 0.3));
    if (save) save.textContent = fmtRp(Math.round(income * 0.2));
  });
}

// Reset data (dipakai dari footer).
const resetLink = document.getElementById('reset-data');
if (resetLink) {
  resetLink.addEventListener('click', (e) => {
    e.preventDefault();
    state = resetState();
    rerender();
  });
}

window.addEventListener('hashchange', render);
render();

// Dipakai halaman laporan & anggaran untuk angka ringkas.
export { CATEGORIES, totals };
