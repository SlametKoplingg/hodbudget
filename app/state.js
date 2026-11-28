// State hodbudget: data bawaan dari data.js + perubahan pengunjung yang
// disimpan di localStorage (tanpa jaringan). Semua perubahan lewat fungsi di sini.

import { BILLS, INCOME_SOURCES, MONTHLY_SAVINGS, TRANSACTIONS } from './data.js';

const KEY = 'hodbudget-v1';

function fresh() {
  return {
    incomeExtra: [], // sumber pemasukan tambahan {id,name,detail,amount}
    incomeRemoved: [], // id sumber bawaan yang dihapus
    txExtra: [], // transaksi tambahan
    txRemoved: [], // id transaksi bawaan yang dihapus
    billsPaid: {}, // id tagihan -> boolean (menimpa bawaan)
    savingsExtra: 0, // setoran tambahan ke dana darurat (Rp)
    jarDelta: {}, // templateId -> {catId: rupiah} perubahan isi toples dari ketuk/seret
    template: 'keluarga',
    shelfIncome: 9800000, // pemasukan yang dipakai rak toples
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return fresh();
    const parsed = JSON.parse(raw);
    const base = fresh();
    return { ...base, ...parsed, jarDelta: { ...(parsed.jarDelta || {}) } };
  } catch {
    return fresh();
  }
}

export function saveState(s) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    // Penyimpanan penuh / dimatikan: situs tetap jalan untuk sesi ini.
  }
}

export function resetState() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // abaikan
  }
  return fresh();
}

export function incomeSources(state) {
  const removed = new Set(state.incomeRemoved);
  return [...INCOME_SOURCES.filter((s) => !removed.has(s.id)), ...state.incomeExtra];
}

export function transactions(state) {
  const removed = new Set(state.txRemoved);
  return [...TRANSACTIONS.filter((t) => !removed.has(t.id)), ...state.txExtra].sort((a, b) =>
    a.date < b.date ? -1 : a.date > b.date ? 1 : 0,
  );
}

export function bills(state) {
  return BILLS.map((b) => (b.id in state.billsPaid ? { ...b, paid: state.billsPaid[b.id] } : b));
}

export function emergencyTotal(state) {
  return 18750000 + state.savingsExtra;
}

export const MONTHLY_SAVINGS_VALUE = MONTHLY_SAVINGS;
