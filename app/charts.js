// charts.js — hand-written SVG charts. No chart library, no network.
// Every chart is a pure function of its data: it returns an SVG string.
// Colours come from the site palette so charts and page share one look.

const INK = '#1d3a6e';
const RUST = '#c8502e';
const GREEN = '#2e7d6b';
const SAND = '#e8ddc9';
const GRID = '#ddd5c2';
const MUTED = '#6b6455';

function svgOpen(w, h, label) {
  return `<svg viewBox="0 0 ${w} ${h}" width="100%" role="img" aria-label="${label}" preserveAspectRatio="xMidYMid meet">`;
}

// Nice round axis maximum just above the data maximum.
function niceMax(max) {
  const pow = Math.pow(10, Math.floor(Math.log10(max)));
  const n = max / pow;
  const m = n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10;
  return m * pow;
}

// ---------------------------------------------------------------------------
// Vertical bar chart. data: [{label, value}], valueLabel formats the top label.
// ---------------------------------------------------------------------------
export function barChart(data, opts = {}) {
  const w = opts.width || 720;
  const h = opts.height || 320;
  const padL = 58, padR = 14, padT = 30, padB = 34;
  const max = niceMax(Math.max(...data.map((d) => d.value)) * 1.05);
  const iw = w - padL - padR;
  const ih = h - padT - padB;
  const slot = iw / data.length;
  const bw = Math.min(46, slot * 0.62);
  const fmt = opts.format || ((v) => String(v));
  const colour = opts.colour || INK;
  const hi = opts.highlightIndex ?? -1;

  let s = svgOpen(w, h, opts.label || 'Bar chart');
  // Gridlines + y labels, 4 steps.
  for (let i = 0; i <= 4; i++) {
    const v = (max * i) / 4;
    const y = padT + ih - (ih * i) / 4;
    s += `<line x1="${padL}" y1="${y}" x2="${w - padR}" y2="${y}" stroke="${GRID}" stroke-width="1"/>`;
    s += `<text x="${padL - 8}" y="${y + 4}" text-anchor="end" font-size="11" fill="${MUTED}">${fmt(v)}</text>`;
  }
  data.forEach((d, i) => {
    const bh = (d.value / max) * ih;
    const x = padL + slot * i + (slot - bw) / 2;
    const y = padT + ih - bh;
    const fill = i === hi ? RUST : colour;
    s += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" rx="3" fill="${fill}"><title>${d.label}: ${fmt(d.value)}</title></rect>`;
    if (opts.showValues !== false) {
      s += `<text x="${(x + bw / 2).toFixed(1)}" y="${(y - 6).toFixed(1)}" text-anchor="middle" font-size="11" font-weight="600" fill="#2b2620">${fmt(d.value)}</text>`;
    }
    s += `<text x="${(x + bw / 2).toFixed(1)}" y="${h - 12}" text-anchor="middle" font-size="11" fill="${MUTED}">${d.label}</text>`;
  });
  return s + '</svg>';
}

// ---------------------------------------------------------------------------
// Line chart over the same data shape. Points are labelled; the area under
// the line is a faint fill so the shape reads at a glance.
// ---------------------------------------------------------------------------
export function lineChart(data, opts = {}) {
  const w = opts.width || 720;
  const h = opts.height || 320;
  const padL = 58, padR = 18, padT = 30, padB = 34;
  const vals = data.map((d) => d.value);
  const min = Math.min(...vals);
  const max = Math.max(...vals);
  const lo = min > 0 ? Math.max(0, min - (max - min) * 0.25) : min - (max - min) * 0.1;
  const hi = max + (max - min) * 0.12;
  const iw = w - padL - padR;
  const ih = h - padT - padB;
  const fmt = opts.format || ((v) => String(v));
  const colour = opts.colour || RUST;
  const x = (i) => padL + (iw * i) / (data.length - 1);
  const y = (v) => padT + ih - ((v - lo) / (hi - lo)) * ih;

  let s = svgOpen(w, h, opts.label || 'Line chart');
  for (let i = 0; i <= 4; i++) {
    const v = lo + ((hi - lo) * i) / 4;
    const gy = y(v);
    s += `<line x1="${padL}" y1="${gy}" x2="${w - padR}" y2="${gy}" stroke="${GRID}" stroke-width="1"/>`;
    s += `<text x="${padL - 8}" y="${gy + 4}" text-anchor="end" font-size="11" fill="${MUTED}">${fmt(v)}</text>`;
  }
  const pts = data.map((d, i) => `${x(i).toFixed(1)},${y(d.value).toFixed(1)}`).join(' ');
  s += `<polygon points="${padL},${padT + ih} ${pts} ${x(data.length - 1).toFixed(1)},${padT + ih}" fill="${colour}" opacity="0.08"/>`;
  s += `<polyline points="${pts}" fill="none" stroke="${colour}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>`;
  data.forEach((d, i) => {
    s += `<circle cx="${x(i).toFixed(1)}" cy="${y(d.value).toFixed(1)}" r="4" fill="#fff" stroke="${colour}" stroke-width="2"><title>${d.label}: ${fmt(d.value)}</title></circle>`;
    s += `<text x="${x(i).toFixed(1)}" y="${(y(d.value) - 10).toFixed(1)}" text-anchor="middle" font-size="11" font-weight="600" fill="#2b2620">${fmt(d.value)}</text>`;
    s += `<text x="${x(i).toFixed(1)}" y="${h - 12}" text-anchor="middle" font-size="11" fill="${MUTED}">${d.label}</text>`;
  });
  return s + '</svg>';
}

// ---------------------------------------------------------------------------
// Donut chart. segments: [{label, value, colour}]. Centre shows the total.
// ---------------------------------------------------------------------------
export function donut(segments, opts = {}) {
  const size = opts.size || 300;
  // The viewBox is wider than the ring so the outside % labels are not cut.
  const vb = size + 56;
  const cx = vb / 2;
  const cy = vb / 2;
  const r = size / 2 - 14;
  const inner = r * 0.62;
  const total = segments.reduce((a, s) => a + s.value, 0);
  let s = svgOpen(vb, vb, opts.label || 'Donut chart');
  let a0 = -Math.PI / 2;
  segments.forEach((seg) => {
    const frac = seg.value / total;
    const a1 = a0 + frac * Math.PI * 2;
    const large = frac > 0.5 ? 1 : 0;
    const x0 = cx + r * Math.cos(a0), y0 = cy + r * Math.sin(a0);
    const x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
    const xi1 = cx + inner * Math.cos(a1), yi1 = cy + inner * Math.sin(a1);
    const xi0 = cx + inner * Math.cos(a0), yi0 = cy + inner * Math.sin(a0);
    s += `<path d="M ${x0.toFixed(1)} ${y0.toFixed(1)} A ${r} ${r} 0 ${large} 1 ${x1.toFixed(1)} ${y1.toFixed(1)} L ${xi1.toFixed(1)} ${yi1.toFixed(1)} A ${inner} ${inner} 0 ${large} 0 ${xi0.toFixed(1)} ${yi0.toFixed(1)} Z" fill="${seg.colour}"><title>${seg.label}: ${seg.share}%</title></path>`;
    // Outside label for the two largest slices only, to keep it readable.
    if (frac >= 0.2) {
      const am = (a0 + a1) / 2;
      const lx = cx + (r + 22) * Math.cos(am);
      const ly = cy + (r + 22) * Math.sin(am);
      s += `<text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="middle" font-size="12" font-weight="700" fill="#2b2620">${seg.share}%</text>`;
    }
    a0 = a1;
  });
  s += `<text x="${cx}" y="${cy - 4}" text-anchor="middle" font-size="13" fill="${MUTED}">${opts.centreTop || 'Total'}</text>`;
  s += `<text x="${cx}" y="${cy + 18}" text-anchor="middle" font-size="17" font-weight="700" fill="#2b2620">${opts.centre || ''}</text>`;
  return s + '</svg>';
}

// ---------------------------------------------------------------------------
// Horizontal stacked bar, 100% width. segments: [{label, share, colour}].
// ---------------------------------------------------------------------------
export function stackedBar(segments, opts = {}) {
  const w = opts.width || 720;
  const h = opts.height || 64;
  const barH = 34;
  const y = 8;
  let s = svgOpen(w, h, opts.label || 'Stacked bar');
  let x = 0;
  segments.forEach((seg) => {
    const sw = (seg.share / 100) * w;
    s += `<rect x="${x.toFixed(1)}" y="${y}" width="${Math.max(sw - 2, 0).toFixed(1)}" height="${barH}" rx="4" fill="${seg.colour}"><title>${seg.label}: ${seg.share}%</title></rect>`;
    if (sw > 90) {
      s += `<text x="${(x + sw / 2).toFixed(1)}" y="${y + barH / 2 + 4}" text-anchor="middle" font-size="12" font-weight="700" fill="#fff">${seg.share}%</text>`;
    }
    x += sw;
  });
  return s + '</svg>';
}

// ---------------------------------------------------------------------------
// Grouped bars: two series side by side per category.
// groups: [{label, a, b}], aLabel / bLabel name the series.
// ---------------------------------------------------------------------------
export function groupedBar(groups, opts = {}) {
  const w = opts.width || 720;
  const h = opts.height || 340;
  const padL = 52, padR = 14, padT = 34, padB = 52;
  const max = niceMax(Math.max(...groups.flatMap((g) => [g.a, g.b])) * 1.06);
  const iw = w - padL - padR;
  const ih = h - padT - padB;
  const slot = iw / groups.length;
  const bw = Math.min(34, slot * 0.26);
  const fmt = opts.format || ((v) => String(v));

  let s = svgOpen(w, h, opts.label || 'Grouped bar chart');
  for (let i = 0; i <= 4; i++) {
    const v = (max * i) / 4;
    const y = padT + ih - (ih * i) / 4;
    s += `<line x1="${padL}" y1="${y}" x2="${w - padR}" y2="${y}" stroke="${GRID}" stroke-width="1"/>`;
    s += `<text x="${padL - 8}" y="${y + 4}" text-anchor="end" font-size="11" fill="${MUTED}">${fmt(v)}</text>`;
  }
  groups.forEach((g, i) => {
    const cx = padL + slot * i + slot / 2;
    const pairs = [
      { v: g.a, fill: INK },
      { v: g.b, fill: RUST },
    ];
    pairs.forEach((p, k) => {
      const bh = (p.v / max) * ih;
      const bx = cx - bw - 3 + k * (bw + 6);
      const by = padT + ih - bh;
      s += `<rect x="${bx.toFixed(1)}" y="${by.toFixed(1)}" width="${bw}" height="${bh.toFixed(1)}" rx="3" fill="${p.fill}"><title>${g.label} — ${k === 0 ? opts.aLabel : opts.bLabel}: ${fmt(p.v)}</title></rect>`;
      s += `<text x="${(bx + bw / 2).toFixed(1)}" y="${(by - 6).toFixed(1)}" text-anchor="middle" font-size="11" font-weight="600" fill="#2b2620">${fmt(p.v)}</text>`;
    });
    s += `<text x="${cx.toFixed(1)}" y="${h - 30}" text-anchor="middle" font-size="12" font-weight="600" fill="#2b2620">${g.label}</text>`;
    s += `<text x="${cx.toFixed(1)}" y="${h - 12}" text-anchor="middle" font-size="11" fill="${MUTED}">${g.sub || ''}</text>`;
  });
  // Legend.
  s += `<rect x="${padL}" y="8" width="12" height="12" rx="2" fill="${INK}"/><text x="${padL + 18}" y="18" font-size="12" fill="#2b2620">${opts.aLabel || 'A'}</text>`;
  const lx = padL + 200;
  s += `<rect x="${lx}" y="8" width="12" height="12" rx="2" fill="${RUST}"/><text x="${lx + 18}" y="18" font-size="12" fill="#2b2620">${opts.bLabel || 'B'}</text>`;
  return s + '</svg>';
}

// Small horizontal bar used for single-metric comparisons (one row per item).
export function hbars(rows, opts = {}) {
  const w = opts.width || 720;
  const rowH = opts.rowH || 44;
  const h = rows.length * rowH + 16;
  const padL = opts.labelWidth || 110;
  const padR = 70;
  const max = niceMax(Math.max(...rows.map((r) => r.value)) * 1.05);
  const fmt = opts.format || ((v) => String(v));
  let s = svgOpen(w, h, opts.label || 'Horizontal bar chart');
  rows.forEach((r, i) => {
    const y = 10 + i * rowH;
    const bw = ((r.value / max) * (w - padL - padR));
    s += `<text x="${padL - 10}" y="${y + 20}" text-anchor="end" font-size="12" font-weight="600" fill="#2b2620">${r.label}</text>`;
    s += `<rect x="${padL}" y="${y + 6}" width="${Math.max(bw, 2).toFixed(1)}" height="22" rx="4" fill="${r.colour || INK}"><title>${r.label}: ${fmt(r.value)}</title></rect>`;
    s += `<text x="${(padL + bw + 8).toFixed(1)}" y="${y + 22}" font-size="12" font-weight="600" fill="#2b2620">${fmt(r.value)}</text>`;
  });
  return s + '</svg>';
}

export { SAND };
