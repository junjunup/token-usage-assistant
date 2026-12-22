#!/usr/bin/env node
// Limit checkup: how often Claude's usage limits stopped you, from the records Claude Code keeps on this computer.
//
// Reads  ~/.claude/projects/**/*.jsonl, and in it only the lines where Claude Code wrote down a rejected request.
//        Of such a line four fields are decoded: type, timestamp, error and quotaLimits. Conversation text is skipped
//        as bytes, never decoded. Nothing is written, nothing is sent: there is no network code in this file.
// Counts one stop per limit window (all rejections before the same reset are one stop). Nothing is estimated.
//
// node limit-checkup.cjs [--days 30] [--lang zh|en] [--json]
'use strict';
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const DAY = 86400000;
const REPO = 'github.com/junjunup/token-usage-assistant';
const KNOWN = ['five_hour', 'seven_day', 'seven_day_opus', 'seven_day_sonnet'];

// ---- reading ----

const stringEnd = (s, i) => {
  for (i++; i < s.length; i++) {
    if (s[i] === '\\') i++;
    else if (s[i] === '"') return i + 1;
  }
  throw new Error('json');
};
const valueEnd = (s, i) => {
  if (s[i] === '"') return stringEnd(s, i);
  if (s[i] !== '{' && s[i] !== '[') {
    while (i < s.length && !',}]'.includes(s[i])) i++;
    return i;
  }
  for (let depth = 0; i < s.length; i++) {
    if (s[i] === '"') i = stringEnd(s, i) - 1;
    else if (s[i] === '{' || s[i] === '[') depth++;
    else if ((s[i] === '}' || s[i] === ']') && --depth === 0) return i + 1;
  }
  throw new Error('json');
};
// The wanted fields of a record's own top level; everything else, nested look-alikes included, is stepped over.
function topFields(s, wanted) {
  const out = {};
  const space = (i) => {
    while (s[i] === ' ' || s[i] === '\t' || s[i] === '\r') i++;
    return i;
  };
  let i = space(0);
  if (s[i] !== '{') return out;
  i = space(i + 1);
  while (s[i] === '"') {
    const end = stringEnd(s, i),
      key = s.slice(i + 1, end - 1);
    i = space(space(end) + 1);
    const stop = valueEnd(s, i);
    if (wanted.includes(key)) out[key] = JSON.parse(s.slice(i, stop));
    i = space(stop);
    if (s[i] !== ',') break;
    i = space(i + 1);
  }
  return out;
}

function logFiles(roots) {
  const files = [];
  const walk = (dir) => {
    let entries;
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const e of entries) {
      const file = path.join(dir, e.name);
      if (e.isDirectory()) walk(file);
      else if (e.isFile() && e.name.endsWith('.jsonl')) files.push(file);
    }
  };
  for (const root of new Set(roots)) walk(path.join(root, 'projects'));
  return files;
}
function defaultRoots(env = process.env, home = os.homedir()) {
  if (env.CLAUDE_CONFIG_DIR) return env.CLAUDE_CONFIG_DIR.split(',').map((d) => d.trim());
  return [path.join(home, '.claude'), path.join(home, '.config', 'claude')];
}

const NEEDLES = ['"quotaLimits"', '"rate_limit"'];
// The records of rejected requests, from a log handed over piece by piece. The pieces are latin1 text: one character
// per byte, so nothing is lost where a piece cuts a character in two, and the fields read here are ASCII.
function rejectionReader() {
  const found = [];
  let rest = '';
  const lines = (block) => {
    const starts = new Set();
    for (const needle of NEEDLES)
      for (let at = block.indexOf(needle); at !== -1;) {
        const end = block.indexOf('\n', at);
        starts.add(block.lastIndexOf('\n', at) + 1);
        at = end === -1 ? -1 : block.indexOf(needle, end);
      }
    for (const start of starts) {
      const end = block.indexOf('\n', start);
      let r;
      try {
        r = topFields(block.slice(start, end === -1 ? block.length : end), [
          'type',
          'timestamp',
          'error',
          'quotaLimits',
        ]);
      } catch {
        continue; // a line still being written
      }
      const at = Date.parse(r.timestamp),
        q = r.quotaLimits;
      if (r.type !== 'assistant' || !Number.isFinite(at)) continue;
      if (q && typeof q === 'object') {
        if (q.status !== 'rejected') continue;
        const known = typeof q.rateLimitType === 'string' && Number.isFinite(q.resetsAt) && q.resetsAt > 0;
        found.push(known ? { at, type: q.rateLimitType, resetsAt: q.resetsAt * 1000 } : { at });
      } else if (r.error === 'rate_limit') found.push({ at });
    }
  };
  return {
    push(piece) {
      const block = rest + piece,
        cut = block.lastIndexOf('\n') + 1;
      if (cut) lines(block.slice(0, cut));
      rest = block.slice(cut);
    },
    end() {
      if (rest) lines(rest);
      return found;
    },
  };
}
// When a log begins: the first dated record in its first 64 KB.
const HEAD = 65536;
function firstTimeIn(head) {
  for (const line of head.split('\n')) {
    try {
      const at = Date.parse(topFields(line, ['timestamp']).timestamp);
      if (Number.isFinite(at)) return at;
    } catch {
      // cut off at 64 KB
    }
  }
  return null;
}
function readPieces(file, size, each) {
  const fd = fs.openSync(file, 'r'),
    chunk = Buffer.allocUnsafe(size);
  try {
    for (let n; (n = fs.readSync(fd, chunk, 0, size, null)) > 0;)
      if (each(chunk.toString('latin1', 0, n)) === false) break;
  } finally {
    fs.closeSync(fd);
  }
}
function rejections(file, chunkSize = 4 << 20) {
  const reader = rejectionReader();
  readPieces(file, chunkSize, (piece) => reader.push(piece));
  return reader.end();
}
function firstTime(file) {
  let at = null;
  readPieces(file, HEAD, (piece) => {
    at = firstTimeIn(piece);
    return false;
  });
  return at;
}

// ---- counting ----

const midnight = (at) => new Date(at).setHours(0, 0, 0, 0);
// The period: whole local days, today included.
function periodStart(days, now) {
  const start = new Date(midnight(now));
  start.setDate(start.getDate() - days + 1);
  return start.getTime();
}
function checkup({ roots = defaultRoots(), days = 30, now = Date.now(), chunkSize } = {}) {
  const from = periodStart(days, now),
    files = logFiles(roots),
    records = [];
  let logsFrom = null,
    unreadable = 0;
  for (const file of files) {
    try {
      const first = firstTime(file);
      if (first !== null && (logsFrom === null || first < logsFrom)) logsFrom = first;
      // A file last written before the period cannot hold a record of it.
      if (fs.statSync(file).mtimeMs >= from) records.push(...rejections(file, chunkSize));
    } catch {
      unreadable++;
    }
  }
  return summarize({ records, files: files.length, unreadable, logsFrom, days, now });
}
function summarize({ records, files, unreadable = 0, logsFrom = null, days = 30, now = Date.now() }) {
  const from = periodStart(days, now);
  const windows = new Map(),
    unclear = new Set();
  for (const r of records) {
    if (r.at < from || r.at > now) continue;
    if (!r.type) {
      unclear.add(r.at); // resumed sessions copy records: the same moment is the same record
      continue;
    }
    const key = r.type + '|' + Math.round(r.resetsAt / 60000),
      known = windows.get(key);
    if (!known || r.at < known.at) windows.set(key, r);
  }
  const stops = [...windows.values()].sort((a, b) => a.at - b.at);
  const types = [...KNOWN.slice(0, 2), ...stops.map((s) => s.type)].filter((t, i, all) => all.indexOf(t) === i);
  const limits = types.map((type) => {
    const waits = stops.filter((s) => s.type === type && s.resetsAt > s.at).map((s) => s.resetsAt - s.at);
    return {
      type,
      stops: stops.filter((s) => s.type === type).length,
      averageWaitMs: waits.length ? Math.round(waits.reduce((a, b) => a + b, 0) / waits.length) : null,
      longestWaitMs: waits.length ? Math.max(...waits) : null,
    };
  });
  return { from, to: now, days, files, unreadable, logsFrom, limits, stops, unclear: unclear.size };
}
// The densest 7 days, when they hold at least three quarters of four or more stops and the period is longer.
function densestWeek(stops, days) {
  if (stops.length < 4 || days <= 7) return null;
  let best = null;
  for (const s of stops) {
    const from = midnight(s.at),
      end = new Date(from).setDate(new Date(from).getDate() + 7),
      inside = stops.filter((x) => x.at >= from && x.at < end);
    if (!best || inside.length > best.count) best = { count: inside.length, from, to: inside[inside.length - 1].at };
  }
  return best.count >= stops.length * 0.75 && midnight(best.to) > best.from ? best : null;
}

// ---- report ----

const two = (n) => String(n).padStart(2, '0');
const TEXT = {
  zh: {
    names: {
      five_hour: '5 小时上限',
      seven_day: '每周上限',
      seven_day_opus: '每周上限（Opus）',
      seven_day_sonnet: '每周上限（Sonnet）',
    },
    title: (r) => `Claude 限额体检 · 近 ${r.days} 天`,
    count: (n) => `拦下 ${n} 次`,
    wait: (avg, max) => (max ? `被拦时离重置平均还有 ${avg}，最长 ${max}` : `被拦时离重置还有 ${avg}`),
    span: (d, h, m) => (d ? `${d} 天 ${h} 小时` : h ? `${h} 小时 ${m} 分` : `${m} 分`),
    date: (at) => `${new Date(at).getMonth() + 1} 月 ${new Date(at).getDate()} 日`,
    byDay: '哪几天',
    byHour: '什么时候',
    hours: ['凌晨 0–6 点', '上午 6–12 点', '下午 12–18 点', '晚上 18–24 点'],
    earlier: (n) => `更早还有 ${n} 天`,
    none: '这段时间的本机日志里，没有被限额拦下的记录。',
    onlyFive: '拦住你的是 5 小时上限，不是每周上限。',
    onlyWeek: '拦住你的是每周上限，不是 5 小时上限。',
    dense: (n, all, a, b) => `${all} 次里有 ${n} 次集中在 ${a}到 ${b}。`,
    unclear: (n) => `另有 ${n} 条限流记录没写明是哪个上限，没有计入。`,
    unreadable: (n) => `有 ${n} 个日志文件读不出来，可能有遗漏。`,
    late: (d) => `本机日志从 ${d}才开始有，更早的不在内。`,
    source: '数据是 Claude Code 自己写在本机的拒绝记录，不是估算；不读对话，不联网。',
    scope: '只含这台电脑上的 Claude Code。它默认约 30 天后清理旧日志，更早的可能已经没了。',
    empty:
      '没有找到 Claude Code 的会话日志（~/.claude/projects）。在用 Claude Code 的电脑上运行，或设置 CLAUDE_CONFIG_DIR。',
  },
  en: {
    names: {
      five_hour: '5-hour limit',
      seven_day: 'Weekly limit',
      seven_day_opus: 'Weekly limit (Opus)',
      seven_day_sonnet: 'Weekly limit (Sonnet)',
    },
    title: (r) => `Claude limit checkup · last ${r.days} days`,
    count: (n) => `stopped you ${n === 1 ? 'once' : n + ' times'}`,
    wait: (avg, max) => (max ? `reset was ${avg} away on average, ${max} at most` : `reset was ${avg} away`),
    span: (d, h, m) => (d ? `${d}d ${h}h` : h ? `${h}h ${two(m)}m` : `${m}m`),
    date: (at) => new Date(at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    byDay: 'Which days',
    byHour: 'What time',
    hours: ['night 0–6', 'morning 6–12', 'afternoon 12–18', 'evening 18–24'],
    earlier: (n) => `${n} earlier ${n === 1 ? 'day' : 'days'} not shown`,
    none: 'The logs on this computer hold no request stopped by a usage limit in this period.',
    onlyFive: 'It is the 5-hour limit that stops you, not the weekly one.',
    onlyWeek: 'It is the weekly limit that stops you, not the 5-hour one.',
    dense: (n, all, a, b) => `${n} of the ${all} fell between ${a} and ${b}.`,
    unclear: (n) =>
      `${n} more rate-limit ${n === 1 ? 'record does' : 'records do'} not name a limit and ${n === 1 ? 'is' : 'are'} not counted.`,
    unreadable: (n) => `${n} log ${n === 1 ? 'file' : 'files'} could not be read, so some stops may be missing.`,
    late: (d) => `The logs on this computer only start on ${d}.`,
    source:
      'From the rejections Claude Code itself logs here, not an estimate. No conversation is read, nothing is sent.',
    scope:
      'Claude Code on this computer only. It deletes logs after about 30 days by default, so older stops may be gone.',
    empty:
      'No Claude Code session logs found (~/.claude/projects). Run this where you use Claude Code, or set CLAUDE_CONFIG_DIR.',
  },
};
const width = (s) => [...s].reduce((w, c) => w + (c.codePointAt(0) >= 0x2e80 ? 2 : 1), 0);
const pad = (s, w) => s + ' '.repeat(Math.max(0, w - width(s)));

const spanText = (ms, lang) => {
  const m = Math.round(ms / 60000);
  return TEXT[lang].span(Math.floor(m / 1440), Math.floor((m % 1440) / 60), m % 60);
};
// What the numbers say, and what they leave out.
function findings(r, lang) {
  const x = TEXT[lang],
    five = r.limits[0].stops,
    dense = densestWeek(r.stops, r.days),
    notes = [];
  if (!r.stops.length) notes.push(x.none);
  else if (five === r.stops.length) notes.push(x.onlyFive);
  else if (!five) notes.push(x.onlyWeek);
  if (dense) notes.push(x.dense(dense.count, r.stops.length, x.date(dense.from), x.date(dense.to)));
  if (r.unclear) notes.push(x.unclear(r.unclear));
  if (r.unreadable) notes.push(x.unreadable(r.unreadable));
  if (r.logsFrom !== null && r.logsFrom >= r.from + DAY) notes.push(x.late(x.date(r.logsFrom)));
  return notes;
}

function render(r, { lang = 'en', color = false } = {}) {
  const x = TEXT[lang],
    paint = (code, s) => (color ? `\x1b[${code}m${s}\x1b[0m` : s),
    out = ['', '  ' + paint(1, x.title(r)), ''];
  if (!r.files) return [...out, '  ' + x.empty, ''].join('\n');
  const name = (type) => x.names[type] || type;
  const span = (ms) => spanText(ms, lang);
  const col = Math.max(...r.limits.map((l) => width(name(l.type)))) + 3;
  for (const l of r.limits) {
    out.push('  ' + pad(name(l.type), col) + paint(l.stops ? 33 : 32, x.count(l.stops)));
    if (l.averageWaitMs !== null)
      out.push('  ' + ' '.repeat(col) + paint(2, x.wait(span(l.averageWaitMs), l.stops > 1 && span(l.longestWaitMs))));
  }
  const bars = (rows) => {
    const w = Math.max(...rows.map(([label]) => width(label))) + 2;
    for (const [label, n] of rows) out.push('    ' + pad(label, w) + (n ? paint(33, '■'.repeat(n)) + ' ' + n : '·'));
  };
  if (r.stops.length) {
    const perDay = new Map();
    for (const s of r.stops) perDay.set(midnight(s.at), (perDay.get(midnight(s.at)) || 0) + 1);
    const all = [...perDay];
    out.push('', '  ' + x.byDay);
    bars(all.slice(-10).map(([at, n]) => [x.date(at), n]));
    if (all.length > 10) out.push('    ' + paint(2, x.earlier(all.length - 10)));
    out.push('', '  ' + x.byHour);
    bars(
      x.hours.map((label, i) => [label, r.stops.filter((s) => Math.floor(new Date(s.at).getHours() / 6) === i).length]),
    );
  }
  const notes = findings(r, lang);
  if (notes.length) out.push('', ...notes.map((n) => '  → ' + n));
  out.push('', ...[x.source, x.scope, REPO].map((s) => '  ' + paint(2, s)), '');
  return out.join('\n');
}
function toJSON(r) {
  const iso = (at) => (at === null ? null : new Date(at).toISOString());
  return {
    schema: 1,
    from: iso(r.from),
    to: iso(r.to),
    days: r.days,
    logs: { files: r.files, unreadable: r.unreadable, from: iso(r.logsFrom) },
    limits: r.limits,
    stops: r.stops.map((s) => ({ limit: s.type, at: iso(s.at), resetsAt: iso(s.resetsAt) })),
    unclear: r.unclear,
  };
}

function options(argv, env = process.env) {
  const locale = env.LC_ALL || env.LC_MESSAGES || env.LANG || Intl.DateTimeFormat().resolvedOptions().locale;
  const o = { days: 30, lang: /^zh/i.test(locale) ? 'zh' : 'en', json: false };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--json') o.json = true;
    else if (argv[i] === '--lang' && TEXT[argv[i + 1]]) o.lang = argv[++i];
    else if (argv[i] === '--days' && /^[1-9]\d{0,2}$/.test(argv[i + 1] || '')) o.days = Number(argv[++i]);
    else return null;
  }
  return o;
}
function main() {
  const o = options(process.argv.slice(2));
  if (!o) {
    process.stderr.write('Usage: node limit-checkup.cjs [--days 1-999] [--lang zh|en] [--json]\n');
    process.exitCode = 2;
    return;
  }
  const r = checkup({ days: o.days });
  process.stdout.write(
    o.json
      ? JSON.stringify(toJSON(r), null, 2) + '\n'
      : render(r, { lang: o.lang, color: !!process.stdout.isTTY && !process.env.NO_COLOR }) + '\n',
  );
}
module.exports = { checkup, render, toJSON, options, topFields, rejections, densestWeek, defaultRoots };
// The website (site/) runs this same file in the browser, where it reads the logs itself; these need no file system.
Object.assign(module.exports, {
  TEXT,
  HEAD,
  midnight,
  periodStart,
  rejectionReader,
  firstTimeIn,
  summarize,
  findings,
  spanText,
});
// Also when piped into `node -`, where the module is "[stdin]".
if (require.main === module || module.id === '[stdin]') main();
