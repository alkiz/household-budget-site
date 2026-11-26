// charts.js — Grafik kanvas buatan sendiri (tanpa library luar).
// Dua helper: donat untuk komposisi pengeluaran, dan batang untuk tren.
// Semua ukuran digambar dengan devicePixelRatio agar tajam di layar ponsel.
function setupCanvas(canvas, cssW, cssH) {
  const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.round(cssW * dpr);
  canvas.height = Math.round(cssH * dpr);
  canvas.style.width = cssW + 'px';
  canvas.style.height = cssH + 'px';
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, cssW, cssH);
  return ctx;
}

function drawDonut(canvas, segments, centerTop, centerBottom) {
  const W = canvas.clientWidth || 300;
  const H = 300;
  const ctx = setupCanvas(canvas, W, H);
  const cx = W / 2;
  const cy = H / 2;
  const outer = Math.min(W, H) / 2 - 14;
  const inner = outer - 34;
  const total = segments.reduce((a, s) => a + s.value, 0);
  if (total <= 0) {
    ctx.beginPath();
    ctx.arc(cx, cy, outer, 0, Math.PI * 2);
    ctx.fillStyle = '#e2e8f0';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx, cy, inner, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.fillStyle = '#64748b';
    ctx.font = '600 14px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Belum ada', cx, cy - 4);
    ctx.fillText('pengeluaran', cx, cy + 14);
    return;
  }
  let start = -Math.PI / 2;
  for (const s of segments) {
    const frac = s.value / total;
    const end = start + frac * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, outer, start, end);
    ctx.closePath();
    ctx.fillStyle = s.color;
    ctx.fill();
    start = end;
  }
  // Lubang tengah + label.
  ctx.beginPath();
  ctx.arc(cx, cy, inner, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.fillStyle = '#0f172a';
  ctx.font = '700 15px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(centerTop, cx, cy - 4);
  ctx.fillStyle = '#64748b';
  ctx.font = '500 12px system-ui, sans-serif';
  ctx.fillText(centerBottom, cx, cy + 14);
}

function drawBars(canvas, bars, opts) {
  const o = opts || {};
  const W = canvas.clientWidth || 600;
  const H = o.height || 240;
  const ctx = setupCanvas(canvas, W, H);
  const padL = 8;
  const padR = 8;
  const padT = 26;
  const padB = 26;
  const max = Math.max.apply(null, bars.map((b) => Math.max(b.a, b.b || 0)).concat([1]));
  const slotW = (W - padL - padR) / bars.length;
  const barW = Math.min(22, slotW / (bars[0] && bars[0].b !== undefined ? 2.6 : 1.4));
  const pairGap = 8;
  ctx.font = '500 10px system-ui, sans-serif';
  ctx.textAlign = 'center';
  bars.forEach((bar, i) => {
    const x0 = padL + i * slotW + slotW / 2;
    const pairs = bar.b !== undefined
      ? [[bar.a, o.colorA || '#059669'], [bar.b, o.colorB || '#f59e0b']]
      : [[bar.a, bar.color || '#059669']];
    pairs.forEach((pair, j) => {
      const value = pair[0];
      const h = Math.max(2, ((H - padT - padB) * value) / max);
      const x = x0 - (pairs.length * (barW + pairGap)) / 2 + j * (barW + pairGap);
      ctx.fillStyle = pair[1];
      roundRect(ctx, x, H - padB - h, barW, h, 4);
      ctx.fill();
      ctx.fillStyle = '#334155';
      ctx.fillText(o.format ? o.format(value) : String(value), x + barW / 2, H - padB - h - 6);
    });
    ctx.fillStyle = '#64748b';
    ctx.fillText(bar.label, x0, H - 8);
  });
  // Garis dasar.
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(padL, H - padB + 0.5);
  ctx.lineTo(W - padR, H - padB + 0.5);
  ctx.stroke();
}

function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}
