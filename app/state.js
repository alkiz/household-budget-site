// state.js — State DompetKu: memuat/menyimpan ke localStorage dan semua
// perhitungan anggaran. Semua angka dihitung dari transaksi, tidak ada
// angka yang di-hardcode di tampilan.
const STORAGE_KEY = 'dompetku-v1';

function cloneSample() {
  return JSON.parse(JSON.stringify(SAMPLE_DATA));
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.transactions) && parsed.budgets) return parsed;
    }
  } catch (e) { /* data rusak -> kembali ke contoh */ }
  return cloneSample();
}

function saveState(state) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) { /* penyimpanan penuh */ }
}

function resetState() {
  const fresh = cloneSample();
  saveState(fresh);
  return fresh;
}

// ---------- format ----------
function fmtIDR(n) {
  const sign = n < 0 ? '-' : '';
  return sign + 'Rp ' + Math.abs(Math.round(n)).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

function fmtShort(n) {
  const abs = Math.abs(n);
  if (abs >= 1000000) return 'Rp ' + (n / 1000000).toFixed(1).replace('.', ',') + ' jt';
  if (abs >= 1000) return 'Rp ' + Math.round(n / 1000) + ' rb';
  return fmtIDR(n);
}

const MONTH_NAMES = {
  '01': 'Januari', '02': 'Februari', '03': 'Maret', '04': 'April',
  '05': 'Mei', '06': 'Juni', '07': 'Juli', '08': 'Agustus',
  '09': 'September', '10': 'Oktober', '11': 'November', '12': 'Desember',
};

function monthLabel(key) {
  const [y, m] = key.split('-');
  return (MONTH_NAMES[m] || m) + ' ' + y;
}

function dateLabel(iso) {
  const [y, m, d] = iso.split('-');
  return parseInt(d, 10) + ' ' + (MONTH_NAMES[m] || m) + ' ' + y;
}

function pct(part, whole) {
  if (!whole) return 0;
  return Math.round((part / whole) * 100);
}

// ---------- perhitungan ----------
function txnsOfMonth(state, month) {
  return state.transactions
    .filter((t) => t.date.slice(0, 7) === month)
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

function monthTotals(state, month) {
  const txns = txnsOfMonth(state, month);
  let income = 0;
  let expense = 0;
  const byCat = {};
  for (const t of txns) {
    if (t.amount > 0) income += t.amount;
    else {
      expense += -t.amount;
      byCat[t.cat] = (byCat[t.cat] || 0) + -t.amount;
    }
  }
  return { income, expense, balance: income - expense, byCat, count: txns.length };
}

function budgetStatus(state, month) {
  const totals = monthTotals(state, month);
  return state.categories
    .filter((c) => c.id !== 'pemasukan')
    .map((c) => {
      const budget = state.budgets[c.id] || 0;
      const spent = totals.byCat[c.id] || 0;
      const left = budget - spent;
      return {
        id: c.id, name: c.name, color: c.color, icon: c.icon,
        budget, spent, left, percent: budget ? Math.round((spent / budget) * 100) : 0,
        over: spent > budget,
      };
    });
}

function totalBudget(state) {
  return Object.values(state.budgets).reduce((a, b) => a + b, 0);
}

function goalProgress(goal) {
  const percent = goal.target ? Math.round((goal.saved / goal.target) * 100) : 0;
  const remaining = Math.max(0, goal.target - goal.saved);
  const monthsLeft = goal.monthly > 0 ? Math.ceil(remaining / goal.monthly) : null;
  return { percent: Math.min(100, percent), remaining, monthsLeft };
}

function categoryOf(state, id) {
  return state.categories.find((c) => c.id === id) || { id, name: id, color: '#64748b', icon: '📦' };
}

// ---------- mutasi ----------
function nextTxnId(state) {
  return 'u' + Date.now().toString(36) + Math.floor(Math.random() * 1000);
}

function addTransaction(state, txn) {
  const t = { id: nextTxnId(state), ...txn };
  state.transactions.push(t);
  saveState(state);
  return t;
}

function updateTransaction(state, id, patch) {
  const t = state.transactions.find((x) => x.id === id);
  if (t) Object.assign(t, patch);
  saveState(state);
  return t;
}

function deleteTransaction(state, id) {
  state.transactions = state.transactions.filter((x) => x.id !== id);
  saveState(state);
}

function setBudget(state, catId, amount) {
  state.budgets[catId] = Math.max(0, Math.round(amount) || 0);
  saveState(state);
}

function addGoal(state, goal) {
  const g = { id: 'g' + Date.now().toString(36), saved: 0, monthly: 0, ...goal };
  state.goals.push(g);
  saveState(state);
  return g;
}

function updateGoal(state, id, patch) {
  const g = state.goals.find((x) => x.id === id);
  if (g) Object.assign(g, patch);
  saveState(state);
  return g;
}

function deleteGoal(state, id) {
  state.goals = state.goals.filter((x) => x.id !== id);
  saveState(state);
}

// ---------- ekspor CSV ----------
function toCSV(state, month) {
  const rows = [['Tanggal', 'Keterangan', 'Kategori', 'Jumlah (Rp)']];
  for (const t of txnsOfMonth(state, month)) {
    rows.push([t.date, t.desc, categoryOf(state, t.cat).name, String(t.amount)]);
  }
  const totals = monthTotals(state, month);
  rows.push([]);
  rows.push(['Total pemasukan', '', '', String(totals.income)]);
  rows.push(['Total pengeluaran', '', '', String(-totals.expense)]);
  rows.push(['Saldo', '', '', String(totals.balance)]);
  return rows.map((r) => r.map((c) => '"' + String(c).replace(/"/g, '""') + '"').join(',')).join('\n');
}

function downloadCSV(state, month) {
  const blob = new Blob([toCSV(state, month)], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'dompetku-' + month + '.csv';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
