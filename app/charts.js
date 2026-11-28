// Canvas charts, drawn with no library: a donut of spending by category
// and a bar chart of monthly spending. Both read real figures from the
// household state, so they always match the tables beside them.

import { CATEGORY_COLORS } from './data.js';

function setupCanvas(canvas) {
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  const width = Math.max(1, Math.round(rect.width));
  const height = Math.max(1, Math.round(rect.height));
  canvas.width = width * dpr;
  canvas.height = height * dpr;
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, width, height };
}

export function drawDonut(canvas, byCategory) {
  const { ctx, width, height } = setupCanvas(canvas);
  const entries = Object.entries(byCategory).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]);
  const total = entries.reduce((sum, [, v]) => sum + v, 0);
  if (!total) {
    ctx.fillStyle = '#5a6b62';
    ctx.font = '15px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('No spending yet', width / 2, height / 2);
    return;
  }
  const cx = width / 2;
  const cy = height / 2;
  const outer = Math.min(width, height) / 2 - 8;
  const inner = outer * 0.58;
  let angle = -Math.PI / 2;
  for (const [cat, value] of entries) {
    const slice = (value / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, outer, angle, angle + slice);
    ctx.closePath();
    ctx.fillStyle = CATEGORY_COLORS[cat] || '#9aa5b1';
    ctx.fill();
    angle += slice;
  }
  ctx.globalCompositeOperation = 'destination-out';
  ctx.beginPath();
  ctx.arc(cx, cy, inner, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = '#1e2b26';
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('$' + Math.round(total).toLocaleString('en-US'), cx, cy - 4);
  ctx.fillStyle = '#5a6b62';
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillText('spent in Nov', cx, cy + 16);
}

export function drawBars(canvas, months, highlightLast = true) {
  const { ctx, width, height } = setupCanvas(canvas);
  const max = Math.max(...months.map((m) => m.spent), 1);
  const padLeft = 52;
  const padBottom = 26;
  const padTop = 14;
  const chartW = width - padLeft - 12;
  const chartH = height - padTop - padBottom;
  const slot = chartW / months.length;
  const barW = Math.min(56, slot * 0.6);

  ctx.strokeStyle = '#d8e0da';
  ctx.fillStyle = '#5a6b62';
  ctx.font = '12px system-ui, sans-serif';
  ctx.textAlign = 'right';
  for (let i = 0; i <= 4; i++) {
    const value = (max / 4) * i;
    const y = padTop + chartH - (value / max) * chartH;
    ctx.beginPath();
    ctx.moveTo(padLeft, y);
    ctx.lineTo(width - 12, y);
    ctx.stroke();
    ctx.fillText('$' + Math.round(value).toLocaleString('en-US'), padLeft - 8, y + 4);
  }

  ctx.textAlign = 'center';
  months.forEach((m, i) => {
    const barH = (m.spent / max) * chartH;
    const x = padLeft + slot * i + (slot - barW) / 2;
    const y = padTop + chartH - barH;
    const isLast = highlightLast && i === months.length - 1;
    ctx.fillStyle = isLast ? '#2f6f5e' : '#9fc3ae';
    ctx.beginPath();
    ctx.roundRect(x, y, barW, barH, [5, 5, 0, 0]);
    ctx.fill();
    ctx.fillStyle = '#1e2b26';
    ctx.font = 'bold 12px system-ui, sans-serif';
    ctx.fillText('$' + Math.round(m.spent).toLocaleString('en-US'), x + barW / 2, y - 6);
    ctx.fillStyle = '#5a6b62';
    ctx.font = '12px system-ui, sans-serif';
    ctx.fillText(m.month, x + barW / 2, height - 8);
  });
}
