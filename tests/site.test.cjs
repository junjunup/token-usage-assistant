// T23.6: the website (site/). It counts with the checkup's own file, may not connect anywhere, and shows days without
// logs as unknown. Synthetic logs; the demo build itself is covered by the Pages workflow.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const ROOT = path.join(__dirname, '..'),
  SCRIPT = path.join(ROOT, 'integrations', 'limit-checkup', 'limit-checkup.cjs');
const { checkup } = require(SCRIPT);
const load = (file) => import(pathToFileURL(file).href);

let built;
const site = () =>
  (built ??= (async () => {
    const out = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'site-')), 'out');
    const { build, demoPage } = await load(path.join(ROOT, 'scripts', 'build-site.mjs'));
    await build(out, { withDemo: false });
    const [words, wall, logs] = await Promise.all(
      ['words.js', 'wall.js', 'read-logs.js'].map((name) => load(path.join(out, name))),
    );
    return { out, demoPage, ...words, ...wall, ...logs, read: (name) => fs.readFileSync(path.join(out, name), 'utf8') };
  })());
test.after(async () => built && fs.rmSync(path.dirname((await built).out), { recursive: true, force: true }));

const at = (day, hour, minute = 0) => new Date(2026, 11, day, hour, minute).getTime(); // December 2026, local time
const NOW = at(22, 12);
const rejected = (when, resetsAt, rateLimitType = 'five_hour') =>
  JSON.stringify({
    type: 'assistant',
    message: { content: [{ type: 'text', text: '已达上限' }] },
    error: 'rate_limit',
    timestamp: new Date(when).toISOString(),
    quotaLimits: { status: 'rejected', resetsAt: resetsAt / 1000, rateLimitType },
  });
const said = (when, text) =>
  JSON.stringify({ type: 'user', timestamp: new Date(when).toISOString(), message: { content: text } });
const replied = (when) => JSON.stringify({ ...JSON.parse(said(when, 'x')), type: 'assistant', requestId: 'req_x' });

test('T23.6: both pages are complete, and load nothing from elsewhere', async () => {
  const { read, WORDS } = await site();
  const shape = (w) => Object.entries(w).map(([k, v]) => [k, Array.isArray(v) ? v.length : typeof v]);
  assert.deepEqual(shape(WORDS.en), shape(WORDS.zh));
  for (const [file, lang, root] of [
    ['index.html', 'zh-CN', ''],
    ['en/index.html', 'en', '../'],
  ]) {
    const html = read(file);
    assert.match(html, new RegExp(`<html lang="${lang}">`));
    assert.doesNotMatch(html, /\{\{|\{path\}|undefined/);
    assert.match(
      html,
      /default-src 'none'; script-src 'self';[^"]*connect-src 'none'; base-uri 'none'; form-action 'none'/,
    );
    const loaded = [
      ...html.matchAll(/(?:(?<![-\w])src|srcset|<link rel="(?:stylesheet|icon)"[^>]*href)="([^"]+)"/g),
    ].map((m) => m[1]);
    assert.ok(loaded.length >= 5);
    for (const url of loaded) {
      assert.ok(url.startsWith(root) && !/^(https?:)?\/\//.test(url), url);
      assert.ok(fs.existsSync(path.join((await site()).out, path.dirname(file), url)), url);
    }
  }
});

test('T23.6: the page’s scripts hold no code that sends or stores anything', () => {
  for (const name of fs.readdirSync(path.join(ROOT, 'site')).filter((n) => n.endsWith('.js')))
    assert.doesNotMatch(
      fs.readFileSync(path.join(ROOT, 'site', name), 'utf8'),
      /\bfetch\b|XMLHttpRequest|WebSocket|EventSource|sendBeacon|RTCPeer|import\(|localStorage|sessionStorage|indexedDB|\.cookie/,
      name,
    );
});

test('T23.6: a dropped folder gives the same numbers as the command, records across read boundaries included', async (t) => {
  const { readLogs, read } = await site();
  assert.ok(read('limit-checkup.js').includes(fs.readFileSync(SCRIPT, 'utf8').replace(/^#!.*\n/, '')), 'the same file');
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'site-logs-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const old = at(1, 0) - 40 * 86400000,
    long = said(at(5, 9), '字'.repeat(Math.ceil((4 << 20) / 3) - 80)), // ends just short of the first 4 MB
    logs = {
      'p/a.jsonl': [
        long,
        rejected(at(6, 15), at(6, 19)),
        said(at(7, 9), 'x'),
        rejected(at(9, 1), at(9, 5, 30)),
        replied(at(9, 3)),
      ],
      'p/a/sub/b.jsonl': [rejected(at(6, 15, 30), at(6, 19)), rejected(at(12, 20), at(15, 8), 'seven_day')],
      'q/old.jsonl': [said(old, 'x'), rejected(old, old + 3600000)],
    },
    files = [];
  for (const [name, rows] of Object.entries(logs)) {
    const file = path.join(root, 'projects', name),
      time = name.includes('old') ? old : NOW;
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, rows.join('\n') + '\n');
    fs.utimesSync(file, time / 1000, time / 1000);
    files.push(new File([fs.readFileSync(file)], path.basename(name), { lastModified: time }));
  }
  const seen = [],
    page = await readLogs(files, { now: NOW, onProgress: (done, all) => seen.push([done, all]) }),
    command = checkup({ roots: [root], now: NOW });
  assert.deepEqual(JSON.parse(JSON.stringify(page)), JSON.parse(JSON.stringify(command)));
  assert.deepEqual([page.stops.length, page.logsFrom, page.files], [3, old, 3]);
  assert.deepEqual(
    page.stops.map((s) => (s.heldUntil - s.at) / 3600000),
    [4, 2, 60],
    'the second ended when Claude answered again',
  );
  assert.deepEqual(seen.at(-1), [3, 3]);
  const broken = {
    size: 9,
    lastModified: NOW,
    slice: () => ({ arrayBuffer: () => Promise.reject(new Error('gone')) }),
  };
  assert.equal((await readLogs([broken, files[0]], { now: NOW })).unreadable, 1);
});

test('T23.6: only session logs are opened; the prompt history beside them never is', async () => {
  const { sessionLogs } = await site();
  const chosen = (...paths) => sessionLogs(paths.map((p) => ({ path: p, file: p })));
  assert.deepEqual(
    chosen('.claude/history.jsonl', '.claude/projects/a/b.jsonl', '.claude/other/c.jsonl', '.claude/projects/a/d.txt'),
    ['.claude/projects/a/b.jsonl'],
  );
  assert.deepEqual(chosen('/projects/a/b.jsonl', '/projects/c.jsonl'), ['/projects/a/b.jsonl', '/projects/c.jsonl']);
  assert.deepEqual(chosen('a-project/b.jsonl', 'a-project/history.jsonl'), ['a-project/b.jsonl']);
  assert.deepEqual(chosen('photos/a.png'), []);
});

test('T23.6: days without logs are unknown, not free of stops; ticks are painted only as far as a limit reached', async () => {
  const { days, tick } = await site();
  const from = at(18, 0),
    report = {
      from,
      to: NOW,
      logsFrom: at(19, 15),
      stops: [
        { at: at(20, 9, 30), resetsAt: at(20, 11), type: 'five_hour' },
        { at: at(20, 10), resetsAt: at(21, 6), type: 'seven_day' },
      ],
    },
    all = days(report);
  assert.deepEqual(
    all.map((d) => [d.known, d.stops.length, d.blocks.length]),
    [
      [false, 0, 0],
      [true, 0, 0],
      [true, 2, 2],
      [true, 0, 1],
      [true, 0, 0],
    ],
  );
  assert.equal(tick(all[0], 5).base, 'unknown');
  assert.deepEqual(tick(all[2], 8), { base: 'open', hits: [] });
  const half = tick(all[2], 9).hits;
  assert.equal(half.length, 1);
  assert.ok(Math.abs(half[0].from - 0.5) < 1e-9 && Math.abs(half[0].to - 1) < 1e-9);
  assert.deepEqual(
    tick(all[2], 10).hits.map((h) => h.weekly),
    [false, true],
    'the weekly limit is painted over the other',
  );
  assert.deepEqual([tick(all[3], 5).hits.length, tick(all[3], 6).hits.length], [1, 0]);
  assert.deepEqual([tick(all[4], 11).base, tick(all[4], 12).base], ['open', 'ahead']);
  assert.ok(days({ ...report, logsFrom: null, stops: [] }).every((d) => !d.known));
});

test('T23.6: the sample is the one shown in the README', async () => {
  const { sample } = await site();
  const r = sample(NOW),
    minutes = (ms) => ms / 60000;
  assert.deepEqual(
    r.limits.map((l) => [l.type, l.stops, minutes(l.heldMs), minutes(l.longestMs)]),
    [
      ['five_hour', 9, 1395, 245],
      ['seven_day', 1, 2160, 2160],
    ],
  );
  // A 5-hour window cannot begin before the one before it was reset.
  const five = r.stops.filter((s) => s.type === 'five_hour');
  for (let i = 1; i < five.length; i++) assert.ok(five[i].resetsAt - 5 * 3600000 >= five[i - 1].resetsAt, String(i));
});

test('T23.6: the demo may not connect anywhere and takes no keys', async () => {
  const { demoPage } = await site();
  const html = demoPage('<!doctype html><html><head><title>x</title></head><body></body></html>');
  assert.match(html, /connect-src 'none'/);
  assert.match(html, /<script src="\.\/no-keys\.js"><\/script>/);
  assert.match(
    fs.readFileSync(path.join(ROOT, 'site', 'no-keys.js'), 'utf8'),
    /input\[type="password"\][\s\S]*disabled = true/,
  );
  assert.throws(() => demoPage('<html></html>'), /no <head>/);
});
