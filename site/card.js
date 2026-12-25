// The picture to save: drawn on a canvas in this tab, nothing leaves it.
import { TEXT, findings, spanText } from './limit-checkup.js';
import { WORDS } from './words.js';
import { days, tick } from './wall.js';

export const CARD = { width: 1080, height: 1350 };
const INK = { paper: '#ffffff', ink: '#18181b', quiet: '#65656e', open: '#cdeedd', five: '#e0434f', line: '#d9d9de' };
const FONT = "'Geist', 'PingFang SC', 'Microsoft YaHei UI', 'Noto Sans CJK SC', sans-serif";

function fit(c, words, size, weight, max) {
  for (; size > 20; size -= 2) {
    c.font = `${weight} ${size}px ${FONT}`;
    if (c.measureText(words).width <= max) break;
  }
  return size;
}
export function drawCard(canvas, report, lang, { site, isSample }) {
  const w = WORDS[lang],
    x = TEXT[lang],
    c = canvas.getContext('2d'),
    M = 72,
    W = CARD.width - 2 * M;
  Object.assign(canvas, CARD);
  c.fillStyle = INK.paper;
  c.fillRect(0, 0, CARD.width, CARD.height);
  c.textBaseline = 'alphabetic';

  c.fillStyle = INK.ink;
  const title = w.cardTitle(report.stops.length, report.days, spanText(report.heldMs, lang)),
    size = fit(c, title, 64, 600, W);
  c.fillText(title, M, M + size);

  // the wall
  const all = days(report),
    axis = 76,
    top = 210,
    height = 640,
    step = (W - axis) / all.length,
    row = height / 24;
  c.font = `400 22px ${FONT}`;
  for (const h of [0, 6, 12, 18]) {
    c.fillStyle = INK.quiet;
    c.fillText(w.hour(h), M, top + h * row + 18);
  }
  all.forEach((d, i) => {
    const left = M + axis + i * step,
      width = step - 5;
    for (let h = 0; h < 24; h++) {
      const y = top + h * row,
        tall = row - 6,
        t = tick(d, h);
      if (t.base === 'open') {
        c.fillStyle = INK.open;
        c.fillRect(left, y, width, t.until * tall);
      } else if (t.base === 'unknown') {
        c.strokeStyle = INK.line;
        c.strokeRect(left + 0.5, y + 0.5, width - 1, tall - 1);
      }
      for (const hit of t.hits) {
        c.fillStyle = hit.weekly ? INK.ink : INK.five;
        c.fillRect(left, y + hit.from * tall, width, (hit.to - hit.from) * tall);
      }
    }
    if (i % 7 === all.length % 7 || i === all.length - 1) {
      c.fillStyle = INK.quiet;
      c.textAlign = i === all.length - 1 ? 'right' : 'left';
      const day = new Date(d.day);
      if (i === all.length - 1 || all.length - 1 - i > 3)
        c.fillText(
          `${day.getMonth() + 1}/${day.getDate()}`,
          i === all.length - 1 ? left + width : left,
          top + height + 28,
        );
      c.textAlign = 'left';
    }
  });

  // what it says
  let y = top + height + 104;
  for (const l of report.limits) {
    if (!l.stops && report.stops.length) continue;
    const weekly = l.type !== 'five_hour',
      name = x.names[l.type] || l.type;
    c.fillStyle = l.stops ? (weekly ? INK.ink : INK.five) : INK.open;
    c.fillRect(M, y - 24, 14, 28);
    c.fillStyle = INK.ink;
    c.font = `600 34px ${FONT}`;
    const head = `${name}  ${w.cardCount(l.stops)}`;
    c.fillText(head, M + 32, y);
    if (l.stops) {
      const held = x.held(spanText(l.heldMs, lang), l.stops > 1 && spanText(l.longestMs, lang));
      c.fillStyle = INK.quiet;
      fit(c, held, 27, 400, W - 32);
      c.fillText(held, M + 32, y + 40);
      y += 40;
    }
    y += 62;
  }
  c.fillStyle = INK.quiet;
  for (const note of findings(report, lang).slice(-2)) {
    if (y > CARD.height - 150) break;
    fit(c, note, 27, 400, W);
    c.fillText(note, M, y);
    y += 40;
  }
  const foot = CARD.height - M;
  c.fillStyle = INK.quiet;
  c.font = `400 24px ${FONT}`;
  c.fillText(isSample ? w.cardSample : w.cardFoot, M, foot - 36);
  c.fillStyle = INK.ink;
  c.font = `500 24px ${FONT}`;
  c.fillText(site, M, foot);
}
