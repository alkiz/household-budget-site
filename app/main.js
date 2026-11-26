// main.js — Router hash + semua interaksi DompetKu.
// Rute: #/ dasbor, #/transaksi, #/anggaran, #/tujuan, #/laporan, #/tentang.
let state = loadState();
const ui = { month: state.currentMonth, filterCat: 'semua', search: '' };
const viewEl = document.getElementById('view');

const ROUTES = {
  '/': viewDashboard,
  '/transaksi': viewTransactions,
  '/anggaran': viewBudget,
  '/tujuan': viewGoals,
  '/laporan': viewReport,
  '/tentang': viewAbout,
};

const NAV = [
  ['/', 'Dasbor'],
  ['/transaksi', 'Transaksi'],
  ['/anggaran', 'Anggaran'],
  ['/tujuan', 'Tujuan'],
  ['/laporan', 'Laporan'],
  ['/tentang', 'Tentang'],
];

function currentRoute() {
  const hash = location.hash.replace(/^#/, '') || '/';
  return ROUTES[hash] ? hash : '/';
}

function renderNav(route) {
  const nav = document.getElementById('nav');
  nav.innerHTML = NAV.map(([path, label]) =>
    '<a href="#' + path + '"' + (path === route ? ' aria-current="page"' : '') + '>' + label + '</a>').join('');
}

function render() {
  const route = currentRoute();
  renderNav(route);
  const view = ROUTES[route](state, ui);
  viewEl.innerHTML = view.html;
  if (view.draw) view.draw();
  window.scrollTo(0, 0);
}

function toast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(t._timer);
  t._timer = setTimeout(() => t.classList.remove('show'), 2500);
}

// ---------- event delegation ----------
document.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-action]');
  if (!btn) return;
  const action = btn.dataset.action;
  const id = btn.dataset.id;
  if (action === 'del-txn') {
    if (confirm('Hapus transaksi ini?')) { deleteTransaction(state, id); render(); toast('Transaksi dihapus.'); }
  } else if (action === 'edit-txn') {
    openEditDialog(id);
  } else if (action === 'del-goal') {
    if (confirm('Hapus tujuan ini?')) { deleteGoal(state, id); render(); toast('Tujuan dihapus.'); }
  } else if (action === 'export-csv') {
    downloadCSV(state, ui.month);
    toast('Laporan CSV ' + monthLabel(ui.month) + ' diunduh.');
  } else if (action === 'reset-data') {
    if (confirm('Kembalikan semua data ke contoh awal? Perubahanmu akan hilang.')) {
      state = resetState();
      ui.month = state.currentMonth;
      render();
      toast('Data contoh dipulihkan.');
    }
  }
});

document.addEventListener('change', (e) => {
  const el = e.target;
  if (el.id === 'monthSelect') {
    ui.month = el.value;
    render();
  } else if (el.id === 'filterCat') {
    ui.filterCat = el.value;
    render();
  }
});

document.addEventListener('input', (e) => {
  if (e.target.id === 'searchBox') {
    ui.search = e.target.value;
    // Render ulang hanya daftarnya agar fokus ketik tidak hilang.
    const card = document.querySelector('#view .card:last-child');
    const txns = filteredTxns();
    if (card) {
      card.innerHTML = '<h2>Daftar transaksi</h2>' + txnRows(state, txns);
      const count = document.querySelector('.filter-count');
      if (count) count.textContent = txns.length + ' transaksi · ' + fmtIDR(monthTotals(state, ui.month).expense) + ' keluar';
    }
  }
});

function filteredTxns() {
  let txns = txnsOfMonth(state, ui.month);
  if (ui.filterCat && ui.filterCat !== 'semua') txns = txns.filter((t) => t.cat === ui.filterCat);
  if (ui.search) {
    const q = ui.search.toLowerCase();
    txns = txns.filter((t) => t.desc.toLowerCase().includes(q));
  }
  return txns;
}

// ---------- submit form ----------
document.addEventListener('submit', (e) => {
  e.preventDefault();
  const form = e.target;
  const data = new FormData(form);
  if (form.id === 'txnForm') {
    const amount = Math.round(Number(data.get('amount')) || 0);
    if (amount <= 0) { toast('Jumlah harus lebih dari 0.'); return; }
    addTransaction(state, {
      date: String(data.get('date') || ui.month + '-01'),
      desc: String(data.get('desc') || '').trim() || 'Tanpa keterangan',
      cat: String(data.get('cat')),
      amount: data.get('kind') === 'in' ? amount : -amount,
    });
    render();
    toast('Transaksi ditambahkan.');
  } else if (form.id === 'goalForm') {
    addGoal(state, {
      name: String(data.get('name') || '').trim(),
      target: Math.round(Number(data.get('target')) || 0),
      monthly: Math.round(Number(data.get('monthly')) || 0),
      note: String(data.get('note') || '').trim(),
    });
    render();
    toast('Tujuan baru dibuat.');
  } else if (form.classList.contains('budget-form')) {
    setBudget(state, form.dataset.cat, Number(data.get('amount')));
    render();
    toast('Anggaran diperbarui.');
  } else if (form.classList.contains('goal-form')) {
    const gid = form.dataset.id;
    if (form.dataset.kind === 'monthly') {
      updateGoal(state, gid, { monthly: Math.round(Number(data.get('monthly')) || 0) });
      toast('Setoran rutin diperbarui.');
    } else {
      const g = state.goals.find((x) => x.id === gid);
      const add = Math.round(Number(data.get('add')) || 0);
      if (g && add > 0) updateGoal(state, gid, { saved: g.saved + add });
      toast(add > 0 ? 'Tabungan ditambah ' + fmtIDR(add) + '.' : 'Masukkan jumlah tabungan.');
    }
    render();
  } else if (form.id === 'editForm') {
    const id = form.dataset.id;
    const amount = Math.round(Number(data.get('amount')) || 0);
    updateTransaction(state, id, {
      date: String(data.get('date')),
      desc: String(data.get('desc') || '').trim() || 'Tanpa keterangan',
      cat: String(data.get('cat')),
      amount: data.get('kind') === 'in' ? amount : -amount,
    });
    closeEditDialog();
    render();
    toast('Transaksi diperbarui.');
  }
});

// ---------- dialog ubah transaksi ----------
function openEditDialog(id) {
  const t = state.transactions.find((x) => x.id === id);
  if (!t) return;
  const dlg = document.getElementById('editDialog');
  dlg.innerHTML =
    '<form id="editForm" data-id="' + t.id + '" method="dialog" class="form-grid">' +
    '<h2>Ubah transaksi</h2>' +
    '<label>Tanggal<input type="date" name="date" value="' + esc(t.date) + '" required></label>' +
    '<label>Keterangan<input type="text" name="desc" value="' + esc(t.desc) + '" required maxlength="80"></label>' +
    '<label>Kategori<select name="cat">' + state.categories.map((c) =>
      '<option value="' + c.id + '"' + (c.id === t.cat ? ' selected' : '') + '>' + esc(c.name) + '</option>').join('') + '</select></label>' +
    '<label>Jumlah (Rp)<input type="number" name="amount" value="' + Math.abs(t.amount) + '" required min="1"></label>' +
    '<label>Jenis<select name="kind"><option value="out"' + (t.amount < 0 ? ' selected' : '') + '>Pengeluaran</option>' +
    '<option value="in"' + (t.amount > 0 ? ' selected' : '') + '>Pemasukan</option></select></label>' +
    '<div class="dlg-actions"><button class="btn primary" type="submit">Simpan</button>' +
    '<button class="btn" type="button" data-action="close-dialog">Batal</button></div></form>';
  dlg.showModal();
  const cancel = dlg.querySelector('[data-action="close-dialog"]');
  if (cancel) cancel.addEventListener('click', () => dlg.close());
}

function closeEditDialog() {
  const dlg = document.getElementById('editDialog');
  if (dlg && dlg.open) dlg.close();
}

window.addEventListener('hashchange', render);
render();
