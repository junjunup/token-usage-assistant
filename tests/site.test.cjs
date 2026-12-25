// T23.6: the website (site/). It counts with the checkup's own file, may not connect anywhere, and shows days without
// logs as unknown. Synthetic logs; the demo build itself is covered by the Pages workflow.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { spawnSync } = require('node:child_process');
const { pathToFileURL } = require('node:url');
const ROOT = path.join(__dirname, '..'),
  SCRIPT = path.join(ROOT, 'integrations', 'limit-checkup', 'limit-checkup.cjs');
const { checkup, render } = require(SCRIPT);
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
  const scripts = fs.readdirSync(path.join(ROOT, 'site')).filter((n) => n.endsWith('.js'));
  // The page also loads the checkup itself, built from the command's own file.
  for (const name of [...scripts.map((n) => path.join(ROOT, 'site', n)), SCRIPT])
    assert.doesNotMatch(
      fs.readFileSync(name, 'utf8'),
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
  const { days, isOther, tick } = await site();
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
  assert.deepEqual(tick(all[2], 8), { base: 'open', until: 1, hits: [] });
  // T24.1: on the day the logs begin, the hours before that are unknown too; the present hour is painted up to now.
  assert.deepEqual(
    [14, 15].map((h) => tick(all[1], h).base),
    ['unknown', 'open'],
  );
  const halfPast = days({ ...report, to: at(22, 11, 30) }).at(-1);
  assert.deepEqual(
    [10, 11, 12].map((h) => [tick(halfPast, h).base, Math.round(tick(halfPast, h).until * 100)]),
    [
      ['open', 100],
      ['open', 50],
      ['ahead', 100],
    ],
  );
  const half = tick(all[2], 9).hits;
  assert.equal(half.length, 1);
  assert.ok(Math.abs(half[0].from - 0.5) < 1e-9 && Math.abs(half[0].to - 1) < 1e-9);
  assert.deepEqual(
    tick(all[2], 10).hits.map((h) => h.weekly),
    [false, true],
    'the weekly limit is painted over the other',
  );
  // T24.1: a limit the page does not know is not called weekly in the legend.
  const types = ['five_hour', 'seven_day', 'seven_day_opus', 'some_new_limit'];
  assert.deepEqual(types.filter(isOther), ['some_new_limit']);
  assert.deepEqual([tick(all[3], 5).hits.length, tick(all[3], 6).hits.length], [1, 0]);
  assert.deepEqual([tick(all[4], 11).base, tick(all[4], 12).base], ['open', 'ahead']);
  assert.ok(days({ ...report, logsFrom: null, stops: [] }).every((d) => !d.known));
  // T24.1: a limit that has not reset yet is painted up to now, like the total, not into the hours still to come.
  const waiting = { at: at(22, 10), resetsAt: at(23, 2), heldUntil: at(23, 2), type: 'seven_day' },
    today = days({ ...report, stops: [waiting] }).at(-1),
    painted = Array.from({ length: 24 }, (_, h) => tick(today, h).hits.reduce((n, p) => n + p.to - p.from, 0));
  assert.ok(Math.abs(painted.reduce((n, p) => n + p, 0) * 3600000 - (NOW - waiting.at)) < 1);
  assert.ok(painted.every((p, h) => !p || tick(today, h).base === 'open'));
});

test('T23.6: the sample is the one shown in the README', async () => {
  const { sample } = await site();
  const r = sample(NOW),
    readme = fs.readFileSync(path.join(path.dirname(SCRIPT), 'README.md'), 'utf8').replace(/\r\n/g, '\n'),
    minutes = (ms) => ms / 60000;
  for (const lang of ['zh', 'en']) {
    const text = render(r, { lang }).replace(/^\n+|\s+$/g, '');
    assert.ok(readme.includes(`\`\`\`\n${text}\n\`\`\``), 'the README shows this output:\n' + text);
  }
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

test('T24.1: the terminal command names one commit and this file’s SHA-256, on the page as in the README', async () => {
  const { read } = await site();
  const readme = fs.readFileSync(path.join(path.dirname(SCRIPT), 'README.md'), 'utf8'),
    sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex'),
    source = Buffer.from(fs.readFileSync(SCRIPT, 'utf8').replace(/\r\n/g, '\n')),
    pins = [...readme.matchAll(/token-usage-assistant\/([^/\s]+)\/integrations\/limit-checkup\/limit-checkup\.cjs/g)];
  assert.equal(pins.length, 4);
  const commit = pins[0][1];
  assert.match(commit, /^[0-9a-f]{40}$/);
  assert.deepEqual([...new Set(pins.map((m) => m[1]))], [commit]);
  assert.deepEqual(
    [...readme.matchAll(/`([0-9a-f]{64})`/g)].map((m) => m[1]),
    [sha256(source), sha256(source)],
    'after changing the script: commit it, run node scripts/pin-checkup.mjs, commit the README',
  );
  // The commit holds this very file (skipped where the checkout has no history, as in CI).
  const there = spawnSync('git', ['show', `${commit}:integrations/limit-checkup/limit-checkup.cjs`], { cwd: ROOT });
  if (there.status === 0) assert.equal(sha256(there.stdout), sha256(source));
  for (const page of ['index.html', 'en/index.html'])
    assert.ok(read(page).includes(`/${commit}/`) && read(page).includes(`<code>${sha256(source)}</code>`), page);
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
