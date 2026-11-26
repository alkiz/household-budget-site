// views.js — Perender tiap halaman (rute hash). Setiap view mengembalikan
// { html, draw } — draw() dipanggil setelah HTML masuk ke DOM (untuk kanvas).
function esc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function catChip(state, catId) {
  const c = categoryOf(state, catId);
  return '<span class="chip" style="--chip:' + c.color + '">' + esc(c.icon) + ' ' + esc(c.name) + '</span>';
}

function progressBar(percent, color, over) {
  const p = Math.min(100, Math.max(0, percent));
  return '<div class="bar' + (over ? ' over' : '') + '"><div class="bar-fill" style="width:' + p + '%;background:' + color + '"></div></div>';
}

function monthOptions(state, current) {
  return state.months.map((m) =>
    '<option value="' + m + '"' + (m === current ? ' selected' : '') + '>' + monthLabel(m) + '</option>').join('');
}

function txnRows(state, txns) {
  if (!txns.length) return '<p class="empty">Belum ada transaksi di bulan ini.</p>';
  return '<ul class="txn-list">' + txns.map((t) => {
    const c = categoryOf(state, t.cat);
    return '<li class="txn" data-id="' + t.id + '">' +
      '<span class="txn-ico" style="background:' + c.color + '1a;color:' + c.color + '">' + esc(c.icon) + '</span>' +
      '<span class="txn-main"><span class="txn-desc">' + esc(t.desc) + '</span>' +
      '<span class="txn-meta">' + dateLabel(t.date) + ' · ' + esc(c.name) + '</span></span>' +
      '<span class="txn-amt ' + (t.amount > 0 ? 'in' : 'out') + '">' + (t.amount > 0 ? '+' : '−') + fmtIDR(Math.abs(t.amount)).replace('Rp ', '') + '</span>' +
      '<span class="txn-actions"><button class="mini" data-action="edit-txn" data-id="' + t.id + '">Ubah</button>' +
      '<button class="mini danger" data-action="del-txn" data-id="' + t.id + '">Hapus</button></span></li>';
  }).join('') + '</ul>';
}

// ---------------- Dasbor ----------------
function viewDashboard(state, ui) {
  const month = ui.month;
  const totals = monthTotals(state, month);
  const budgets = budgetStatus(state, month);
  const planned = totalBudget(state);
  const spentPlanned = budgets.reduce((a, b) => a + b.spent, 0);
  const over = budgets.filter((b) => b.over);
  const topCats = Object.entries(totals.byCat)
    .map(([id, value]) => ({ id, value, color: categoryOf(state, id).color }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 5);
  const recent = txnsOfMonth(state, month).slice(0, 6);
  const html =
    '<section class="hero">' +
    '<div><p class="eyebrow">Anggaran ' + esc(state.household.name) + ' · ' + monthLabel(month) + '</p>' +
    '<h1>Uangmu terkendali,<br>hidupmu tenang.</h1>' +
    '<p class="lede">Sisa <strong>' + fmtIDR(totals.balance) + '</strong> dari pemasukan ' + fmtIDR(totals.income) +
    ' setelah pengeluaran ' + fmtIDR(totals.expense) + ' bulan ini.</p></div>' +
    '<div class="hero-card"><div class="hero-saldo"><span>Saldo bulan ini</span><strong>' + fmtIDR(totals.balance) + '</strong></div>' +
    '<div class="hero-row"><span>Pemasukan</span><b class="in">+' + fmtIDR(totals.income) + '</b></div>' +
    '<div class="hero-row"><span>Pengeluaran</span><b class="out">−' + fmtIDR(totals.expense) + '</b></div>' +
    '<div class="hero-row"><span>Anggaran terpakai</span><b>' + fmtShort(spentPlanned) + ' dari ' + fmtShort(planned) + '</b></div>' +
    (over.length
      ? '<p class="warn">⚠️ ' + over.length + ' kategori melewati anggaran: ' + over.map((b) => esc(b.name)).join(', ') + '.</p>'
      : '<p class="ok">✅ Semua kategori masih dalam anggaran.</p>') +
    '</div></section>' +
    '<section class="grid-2">' +
    '<div class="card"><h2>Pengeluaran per kategori</h2>' +
    '<canvas id="donut" width="300" height="300" role="img" aria-label="Donat pengeluaran per kategori"></canvas>' +
    '<ul class="legend">' + topCats.map((s) => {
      const c = categoryOf(state, s.id);
      return '<li><span class="dot" style="background:' + c.color + '"></span>' + esc(c.name) +
        '<b>' + fmtShort(s.value) + '</b><span class="pct">' + pct(s.value, totals.expense) + '%</span></li>';
    }).join('') + '</ul></div>' +
    '<div class="card"><h2>Anggaran bulan ini</h2>' +
    budgets.map((b) =>
      '<div class="budget-line"><div class="budget-head"><span>' + esc(b.icon) + ' ' + esc(b.name) + '</span>' +
      '<span>' + fmtShort(b.spent) + ' / ' + fmtShort(b.budget) + '</span></div>' +
      progressBar(b.percent, b.color, b.over) +
      '<div class="budget-foot"><span>' + b.percent + '% terpakai</span>' +
      '<span class="' + (b.over ? 'over-text' : '') + '">' + (b.over ? 'Lewat ' + fmtIDR(-b.left) : 'Sisa ' + fmtIDR(b.left)) + '</span></div></div>'
    ).join('') +
    '<p class="card-link"><a href="#/anggaran">Atur semua anggaran →</a></p></div>' +
    '</section>' +
    '<section class="card"><h2>Transaksi terakhir</h2>' + txnRows(state, recent) +
    '<p class="card-link"><a href="#/transaksi">Lihat semua transaksi →</a></p></section>';
  return {
    html,
    draw() {
      drawDonut(document.getElementById('donut'), topCats, fmtShort(totals.expense), 'pengeluaran');
    },
  };
}

// ---------------- Transaksi ----------------
function viewTransactions(state, ui) {
  const month = ui.month;
  let txns = txnsOfMonth(state, month);
  if (ui.filterCat && ui.filterCat !== 'semua') txns = txns.filter((t) => t.cat === ui.filterCat);
  if (ui.search) {
    const q = ui.search.toLowerCase();
    txns = txns.filter((t) => t.desc.toLowerCase().includes(q));
  }
  const totals = monthTotals(state, month);
  const catOptions = ['<option value="semua">Semua kategori</option>'].concat(
    state.categories.map((c) => '<option value="' + c.id + '"' + (ui.filterCat === c.id ? ' selected' : '') + '>' + esc(c.name) + '</option>')
  ).join('');
  const html =
    '<section class="page-head"><div><p class="eyebrow">Transaksi · ' + monthLabel(month) + '</p>' +
    '<h1>Semua pemasukan &amp; pengeluaran</h1></div>' +
    '<label class="month-pick">Bulan <select id="monthSelect">' + monthOptions(state, month) + '</select></label></section>' +
    '<section class="card filters">' +
    '<select id="filterCat" aria-label="Filter kategori">' + catOptions + '</select>' +
    '<input id="searchBox" type="search" placeholder="Cari transaksi…" value="' + esc(ui.search || '') + '" aria-label="Cari transaksi">' +
    '<span class="filter-count">' + txns.length + ' transaksi · ' + fmtIDR(totals.expense) + ' keluar</span></section>' +
    '<section class="card"><h2>Tambah transaksi</h2>' +
    '<form id="txnForm" class="form-grid">' +
    '<label>Tanggal<input type="date" name="date" value="2026-11-26" required></label>' +
    '<label>Keterangan<input type="text" name="desc" placeholder="cth: Belanja pasar" required maxlength="80"></label>' +
    '<label>Kategori<select name="cat">' + state.categories.map((c) =>
      '<option value="' + c.id + '">' + esc(c.name) + '</option>').join('') + '</select></label>' +
    '<label>Jumlah (Rp)<input type="number" name="amount" placeholder="cth: 150000" required min="1"></label>' +
    '<label>Jenis<select name="kind"><option value="out">Pengeluaran</option><option value="in">Pemasukan</option></select></label>' +
    '<button class="btn primary" type="submit">+ Tambah</button></form>' +
    '<p class="hint">Jumlah selalu ditulis positif; jenis menentukan pemasukan atau pengeluaran.</p></section>' +
    '<section class="card"><h2>Daftar transaksi</h2>' + txnRows(state, txns) + '</section>';
  return { html };
}

// ---------------- Anggaran ----------------
function viewBudget(state, ui) {
  const month = ui.month;
  const budgets = budgetStatus(state, month);
  const totals = monthTotals(state, month);
  const planned = totalBudget(state);
  const html =
    '<section class="page-head"><div><p class="eyebrow">Anggaran · ' + monthLabel(month) + '</p>' +
    '<h1>Amplop anggaran bulanan</h1>' +
    '<p class="lede">Tiap kategori punya batasnya sendiri. Total rencana ' + fmtIDR(planned) +
    ' dari pemasukan ' + fmtIDR(totals.income) + ' — sisanya ' + fmtIDR(totals.income - planned) + ' bebas dipakai atau ditabung.</p></div>' +
    '<label class="month-pick">Bulan <select id="monthSelect">' + monthOptions(state, month) + '</select></label></section>' +
    '<section class="grid-2">' + budgets.map((b) =>
      '<article class="card budget-card' + (b.over ? ' is-over' : '') + '">' +
      '<div class="budget-title"><span class="budget-ico" style="background:' + b.color + '1a;color:' + b.color + '">' + esc(b.icon) + '</span>' +
      '<div><h2>' + esc(b.name) + '</h2><p class="muted">' + (b.over ? '⚠️ Melewati batas ' + fmtIDR(-b.left) : 'Sisa ' + fmtIDR(b.left) + ' dari ' + fmtIDR(b.budget)) + '</p></div>' +
      '<strong class="budget-pct">' + b.percent + '%</strong></div>' +
      progressBar(b.percent, b.color, b.over) +
      '<div class="budget-nums"><span>Terpakai <b>' + fmtIDR(b.spent) + '</b></span><span>Anggaran <b>' + fmtIDR(b.budget) + '</b></span></div>' +
      '<form class="budget-form" data-cat="' + b.id + '">' +
      '<label>Ubah anggaran (Rp)<input type="number" name="amount" value="' + b.budget + '" min="0" required></label>' +
      '<button class="btn" type="submit">Simpan</button></form></article>'
    ).join('') + '</section>' +
    '<section class="card tip"><h2>💡 Cara pakai amplop</h2>' +
    '<p>Anggaran yang sudah habis ditandai merah dan muncul peringatan di dasbor. ' +
    'Ubah angkanya kapan saja — perubahan langsung tersimpan di perangkat ini dan ' +
    'langsung mengubah status semua halaman.</p></section>';
  return { html };
}

// ---------------- Tujuan tabungan ----------------
function viewGoals(state, ui) {
  const totalSaved = state.goals.reduce((a, g) => a + g.saved, 0);
  const totalTarget = state.goals.reduce((a, g) => a + g.target, 0);
  const html =
    '<section class="page-head"><div><p class="eyebrow">Tujuan tabungan</p>' +
    '<h1>Menabung ada tujuannya</h1>' +
    '<p class="lede">Total terkumpul <strong>' + fmtIDR(totalSaved) + '</strong> dari target ' + fmtIDR(totalTarget) +
    ' (' + pct(totalSaved, totalTarget) + '%).</p></div></section>' +
    '<section class="grid-2">' + state.goals.map((g) => {
      const p = goalProgress(g);
      return '<article class="card goal-card">' +
        '<div class="goal-head"><h2>🎯 ' + esc(g.name) + '</h2>' +
        '<button class="mini danger" data-action="del-goal" data-id="' + g.id + '">Hapus</button></div>' +
        '<p class="muted">' + esc(g.note || '') + '</p>' +
        '<div class="goal-nums"><strong>' + fmtIDR(g.saved) + '</strong><span>dari ' + fmtIDR(g.target) + '</span></div>' +
        progressBar(p.percent, '#0d9488', false) +
        '<p class="goal-meta">' + p.percent + '% tercapai · ' +
        (p.remaining > 0
          ? 'kurang ' + fmtIDR(p.remaining) + (p.monthsLeft ? ' · ±' + p.monthsLeft + ' bulan lagi (' + fmtIDR(g.monthly) + '/bln)' : '')
          : '🎉 Target tercapai!') + '</p>' +
        '<form class="goal-form" data-id="' + g.id + '">' +
        '<label>Tambah tabungan (Rp)<input type="number" name="add" placeholder="cth: 250000" min="0" required></label>' +
        '<button class="btn" type="submit">+ Nabung</button></form>' +
        '<form class="goal-form" data-id="' + g.id + '" data-kind="monthly">' +
        '<label>Setoran rutin / bulan (Rp)<input type="number" name="monthly" value="' + g.monthly + '" min="0" required></label>' +
        '<button class="btn" type="submit">Simpan</button></form></article>';
    }).join('') + '</section>' +
    '<section class="card"><h2>Buat tujuan baru</h2>' +
    '<form id="goalForm" class="form-grid">' +
    '<label>Nama tujuan<input type="text" name="name" placeholder="cth: Beli laptop" required maxlength="60"></label>' +
    '<label>Target (Rp)<input type="number" name="target" placeholder="cth: 8000000" required min="1000"></label>' +
    '<label>Setoran / bulan (Rp)<input type="number" name="monthly" placeholder="cth: 500000" min="0"></label>' +
    '<label>Catatan<input type="text" name="note" placeholder="cth: Untuk tahun depan" maxlength="80"></label>' +
    '<button class="btn primary" type="submit">+ Buat tujuan</button></form></section>';
  return { html };
}

// ---------------- Laporan ----------------
function viewReport(state, ui) {
  const month = ui.month;
  const totals = monthTotals(state, month);
  const trend = state.months.map((m) => {
    const t = monthTotals(state, m);
    return { label: monthLabel(m).split(' ')[0].slice(0, 3), a: t.income, b: t.expense };
  });
  const prevIdx = state.months.indexOf(month) - 1;
  const prev = prevIdx >= 0 ? monthTotals(state, state.months[prevIdx]) : null;
  const diff = prev ? totals.expense - prev.expense : 0;
  const byCat = budgetStatus(state, month)
    .sort((a, b) => b.spent - a.spent)
    .slice(0, 5);
  const html =
    '<section class="page-head"><div><p class="eyebrow">Laporan · ' + monthLabel(month) + '</p>' +
    '<h1>Bagaimana uangmu bergerak</h1></div>' +
    '<label class="month-pick">Bulan <select id="monthSelect">' + monthOptions(state, month) + '</select></label></section>' +
    '<section class="grid-3">' +
    '<div class="card stat"><span>Pemasukan</span><strong class="in">+' + fmtIDR(totals.income) + '</strong><p>' + totals.count + ' transaksi bulan ini</p></div>' +
    '<div class="card stat"><span>Pengeluaran</span><strong class="out">−' + fmtIDR(totals.expense) + '</strong><p>' +
    (prev ? (diff <= 0 ? 'Turun ' + fmtIDR(-diff) : 'Naik ' + fmtIDR(diff)) + ' vs ' + monthLabel(state.months[prevIdx]) : 'Bulan pertama data') + '</p></div>' +
    '<div class="card stat"><span>Saldo</span><strong>' + fmtIDR(totals.balance) + '</strong><p>' + pct(totals.balance, totals.income) + '% dari pemasukan tersisa</p></div>' +
    '</section>' +
    '<section class="card"><h2>Tren 3 bulan — pemasukan vs pengeluaran</h2>' +
    '<canvas id="trend" width="600" height="240" role="img" aria-label="Grafik batang tren pemasukan dan pengeluaran"></canvas>' +
    '<p class="legend-inline"><span><i class="dot" style="background:#059669"></i>Pemasukan</span>' +
    '<span><i class="dot" style="background:#f59e0b"></i>Pengeluaran</span></p></section>' +
    '<section class="card"><h2>Kategori terbesar bulan ini</h2>' +
    '<ol class="rank">' + byCat.map((b, i) =>
      '<li><span class="rank-no">' + (i + 1) + '</span><span class="rank-ico" style="color:' + b.color + '">' + esc(b.icon) + '</span>' +
      '<span class="rank-name">' + esc(b.name) + '</span>' +
      progressBar(b.percent, b.color, b.over) +
      '<b>' + fmtIDR(b.spent) + '</b></li>').join('') + '</ol></section>' +
    '<section class="card"><h2>Unduh laporan</h2>' +
    '<p>Semua transaksi ' + monthLabel(month) + ' beserta totalnya dalam satu file CSV — bisa dibuka di spreadsheet apa pun.</p>' +
    '<button class="btn primary" data-action="export-csv">⬇ Unduh CSV ' + monthLabel(month) + '</button></section>';
  return {
    html,
    draw() {
      drawBars(document.getElementById('trend'), trend, {
        format: (v) => (v >= 1000000 ? (v / 1000000).toFixed(1).replace('.', ',') + ' jt' : Math.round(v / 1000) + ' rb'),
      });
    },
  };
}

// ---------------- Tentang ----------------
function viewAbout(state, ui) {
  const html =
    '<section class="page-head"><div><p class="eyebrow">Tentang DompetKu</p>' +
    '<h1>Anggaran rumah tangga, tanpa ribet</h1></div></section>' +
    '<section class="card"><h2>Apa itu DompetKu?</h2>' +
    '<p>DompetKu adalah situs anggaran rumah tangga yang berjalan sepenuhnya di ' +
    'perambanmu — tanpa akun, tanpa server, tanpa koneksi internet. Semua data ' +
    'tersimpan di perangkatmu sendiri (localStorage), jadi catatan keuanganmu ' +
    'tidak pernah dikirim ke mana pun.</p>' +
    '<h2>Cara pakai</h2><ol class="steps">' +
    '<li><b>Dasbor</b> — lihat sekilas saldo, pemasukan, pengeluaran, dan kategori yang melewati anggaran.</li>' +
    '<li><b>Transaksi</b> — catat setiap pemasukan dan pengeluaran; cari dan saring kapan saja.</li>' +
    '<li><b>Anggaran</b> — tentukan batas tiap kategori; situs memperingatkan saat batas terlampaui.</li>' +
    '<li><b>Tujuan</b> — buat target tabungan (dana darurat, liburan, DP rumah) dan pantau progresnya.</li>' +
    '<li><b>Laporan</b> — bandingkan bulan ini dengan bulan lalu dan unduh laporan CSV.</li></ol>' +
    '<h2>Data contoh</h2>' +
    '<p>Angka yang tampil saat pertama dibuka adalah <strong>data contoh</strong> untuk ' +
    'keluarga fiktif (penghasilan Rp 8.500.000/bulan). Ubah, hapus, atau tambah ' +
    'sesukamu — semuanya tersimpan di perangkatmu.</p>' +
    '<button class="btn" data-action="reset-data">↺ Reset ke data contoh</button></section>';
  return { html };
}
