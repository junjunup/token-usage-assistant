// The wall: one column per day, 24 ticks per column. Pure functions, shared by the page and the saved picture.
import { midnight, periodStart, summarize } from './limit-checkup.js';

const MINUTE = 60000;
export const isWeekly = (type) => type !== 'five_hour';
// Painted like the weekly limits, but the page does not know them, so the legend must not call them weekly.
export const isOther = (type) => !/^(five_hour|seven_day)/.test(type);

// Days of the period, each with its 24 local hours and the stretches in it that a limit was in the way, from the moment
// it stopped you until it reset, or until Claude answered again before that, and never past now (report.to): a limit
// that has not reset yet is painted as far as the total counts it. `known` is false before the first log: that is not
// "no stops", and neither are the hours of that first day before it (`since`).
export function days(report) {
  const out = [];
  for (let day = report.from; day <= report.to;) {
    const next = new Date(day).setDate(new Date(day).getDate() + 1);
    const blocks = report.stops
      .map((s) => ({ ...s, heldUntil: Math.min(s.heldUntil ?? s.resetsAt, report.to) }))
      .filter((s) => s.heldUntil > day && s.at < next)
      .map((s) => ({
        type: s.type,
        resetsAt: s.resetsAt,
        from: (Math.max(s.at, day) - day) / (next - day),
        to: (Math.min(s.heldUntil, next) - day) / (next - day),
      }));
    out.push({
      day,
      known: report.logsFrom !== null && next > report.logsFrom,
      since: report.logsFrom > day ? Math.min(1, (report.logsFrom - day) / (next - day)) : 0,
      until: report.to < next ? (report.to - day) / (next - day) : 1,
      stops: report.stops.filter((s) => s.at >= day && s.at < next),
      blocks,
    });
    day = next;
  }
  return out;
}

// The parts of one tick to paint. A tick is painted only as far as the limit reached into that hour, and the present
// hour only as far as now.
export function tick(day, hour) {
  const top = hour / 24,
    bottom = (hour + 1) / 24;
  const base = !day.known || bottom <= day.since ? 'unknown' : top >= day.until ? 'ahead' : 'open';
  const hits = day.blocks
    .filter((b) => b.to > top && b.from < bottom)
    .sort((a, b) => isWeekly(a.type) - isWeekly(b.type)) // the weekly limit is painted last, over the other
    .map((b) => ({
      weekly: isWeekly(b.type),
      from: (Math.max(b.from, top) - top) * 24,
      to: (Math.min(b.to, bottom) - top) * 24,
    }));
  return { base, until: base === 'open' ? Math.min(1, (day.until - top) * 24) : 1, hits };
}

// Sample shown before anyone drops a folder: days ago, time, minutes until the reset, limit, minutes from the reset
// until Claude was used again.
const SAMPLE = [
  [20, '15:20', 125, 'five_hour', 4],
  [14, '10:05', 170, 'five_hour', 2],
  [14, '16:10', 140, 'five_hour', 60],
  [13, '14:25', 245, 'five_hour', 6],
  [12, '09:40', 155, 'five_hour', 1],
  [12, '14:55', 205, 'five_hour', 3],
  [12, '21:40', 100, 'five_hour', 600],
  [11, '13:30', 190, 'five_hour', 8],
  [10, '15:45', 65, 'five_hour', 5],
  [10, '21:00', 36 * 60, 'seven_day', 3],
];
export function sample(now = Date.now()) {
  const today = midnight(now);
  const replies = [];
  const records = SAMPLE.map(([ago, time, minutes, type, later]) => {
    const [h, m] = time.split(':').map(Number),
      at = new Date(new Date(today).setDate(new Date(today).getDate() - ago)).setHours(h, m);
    replies.push(at + (minutes + later) * MINUTE);
    return { at, type, resetsAt: at + minutes * MINUTE };
  });
  return summarize({ records, replies, files: 1, logsFrom: periodStart(30, now), days: 30, now });
}
