// T23.1: the limit checkup (integrations/limit-checkup) counts how often usage limits stopped the user, only from the
// rejections Claude Code logs. Synthetic logs; no real account data.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const DIR = path.join(__dirname, '..', 'integrations', 'limit-checkup'),
  SCRIPT = path.join(DIR, 'limit-checkup.cjs');
const { checkup, render, toJSON, options, topFields, defaultRoots } = require(SCRIPT);

const at = (day, hour, minute = 0) => new Date(2026, 11, day, hour, minute).getTime(); // December 2026, local time
const NOW = at(22, 12);
const rejected = (when, resetsAt, rateLimitType = 'five_hour', extra = {}) => ({
  type: 'assistant',
  uuid: 'SECRET-UUID',
  sessionId: 'SECRET-SESSION',
  cwd: '/SECRET/PATH',
  message: { role: 'assistant', model: '<synthetic>', content: [{ type: 'text', text: 'SECRET 已达上限 "x" \\ }' }] },
  error: 'rate_limit',
  isApiErrorMessage: true,
  timestamp: new Date(when).toISOString(),
  quotaLimits: { status: 'rejected', resetsAt: resetsAt / 1000, rateLimitType, upgradePaths: ['upgrade_plan'] },
  ...extra,
});
const said = (when, text) => ({
  type: 'assistant',
  timestamp: new Date(when).toISOString(),
  message: { content: [{ type: 'text', text }] },
});
function logs(t, files) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'limit-checkup-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  for (const [name, rows] of Object.entries(files)) {
    const file = path.join(root, 'projects', name);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, rows.map((r) => (typeof r === 'string' ? r : JSON.stringify(r))).join('\n') + '\n');
  }
  return root;
}
const run = (root, extra = {}) => checkup({ roots: [root], now: NOW, ...extra });

test('T23.1: one stop per limit window, however many retries, resumed copies or sessions', (t) => {
  const first = rejected(at(6, 15), at(6, 19)),
    root = logs(t, {
      'p/a.jsonl': [
        said(at(1, 9), 'hello'),
        rejected(at(6, 15, 30), at(6, 19)),
        first,
        rejected(at(9, 1), at(9, 5, 30)),
      ],
      'p/a/subagents/b.jsonl': [first, rejected(at(6, 16), at(6, 19))],
      'q/c.jsonl': [rejected(at(12, 20), at(15, 8), 'seven_day'), rejected(at(12, 20), at(15, 8), 'seven_day_opus')],
    });
  const r = run(root);
  assert.deepEqual(
    r.stops.map((s) => [s.type, s.at, s.resetsAt]),
    [
      ['five_hour', at(6, 15), at(6, 19)],
      ['five_hour', at(9, 1), at(9, 5, 30)],
      ['seven_day', at(12, 20), at(15, 8)],
      ['seven_day_opus', at(12, 20), at(15, 8)],
    ],
  );
  const H = 3600000;
  assert.deepEqual(r.limits, [
    { type: 'five_hour', stops: 2, averageWaitMs: 4.25 * H, longestWaitMs: 4.5 * H },
    { type: 'seven_day', stops: 1, averageWaitMs: 60 * H, longestWaitMs: 60 * H },
    { type: 'seven_day_opus', stops: 1, averageWaitMs: 60 * H, longestWaitMs: 60 * H },
  ]);
  assert.equal(r.logsFrom, at(1, 9));
});

test('T23.1: only a record’s own fields count: quoted, nested and non-rejected look-alikes do not', (t) => {
  const real = rejected(at(6, 15), at(6, 19)),
    nested = { type: 'user', timestamp: real.timestamp, toolUseResult: real, message: { content: [real] } };
  const root = logs(t, {
    'p/a.jsonl': [
      said(at(5, 9), JSON.stringify(real)),
      nested,
      { ...said(at(5, 9), 'x'), nested: { quotaLimits: real.quotaLimits, error: 'rate_limit' } },
      { ...real, quotaLimits: { ...real.quotaLimits, status: 'allowed_warning' } },
      { ...real, type: 'user' },
      { ...real, timestamp: 'yesterday' },
      '{"type":"assistant","quotaLimits":{"status":"rejec',
      'not json "quotaLimits"',
    ],
  });
  const r = run(root);
  assert.deepEqual([r.stops, r.unclear], [[], 0]);
  assert.deepEqual(
    { ...topFields('{"a":{"b":"}\\""},"b":[1,{"b":2}],"c":7}', ['b', 'c']) },
    { b: [1, { b: 2 }], c: 7 },
  );
});

test('T23.1: a rate limit that names no window is disclosed, not counted', (t) => {
  const old = rejected(at(6, 15), at(6, 19));
  delete old.quotaLimits;
  const root = logs(t, {
    'p/a.jsonl': [old, rejected(at(7, 9), at(7, 10), 'five_hour', { quotaLimits: { status: 'rejected' } })],
    'p/copy.jsonl': [old],
  });
  const r = run(root);
  assert.deepEqual([r.stops.length, r.unclear], [0, 2]);
  assert.match(render(r, { lang: 'zh' }), /另有 2 条限流记录没写明是哪个上限，没有计入/);
});

test('T23.1: the period is whole local days; records at a read boundary are found', (t) => {
  const rows = [rejected(at(15, 23, 59), at(16, 2)), rejected(at(16, 0), at(16, 4)), rejected(at(22, 13), at(22, 17))],
    root = logs(t, { 'p/a.jsonl': [said(at(1, 0), '字'.repeat(300)), ...rows] });
  for (const chunkSize of [7, 64, 1000, 1 << 20])
    assert.deepEqual(
      run(root, { days: 7, chunkSize }).stops.map((s) => s.at),
      [at(16, 0)],
      'chunk ' + chunkSize,
    );
  assert.equal(run(root, { days: 30 }).stops.length, 2, 'a record from the future is not counted');
});

test('T23.1: the report states facts and coverage; nothing found is not reported as "0 stops" without logs', (t) => {
  const none = run(logs(t, {}));
  assert.match(render(none, { lang: 'zh' }), /没有找到 Claude Code 的会话日志/);
  assert.doesNotMatch(render(none, { lang: 'zh' }), /拦下/);
  assert.match(render(none), /No Claude Code session logs found/);

  const quiet = run(logs(t, { 'p/a.jsonl': [said(at(20, 9), 'x')] }));
  assert.match(render(quiet, { lang: 'zh' }), /没有被限额拦下的记录[\s\S]*本机日志从 12 月 20 日才开始有/);

  const busy = run(
    logs(t, {
      'p/a.jsonl': [
        said(at(1, 0) - 30 * 86400000, 'x'),
        rejected(at(1, 8), at(1, 12)),
        ...[6, 7, 8, 9].map((d) => rejected(at(d, 14), at(d, 16))),
      ],
    }),
  );
  const zh = render(busy, { lang: 'zh' }),
    en = render(busy);
  assert.match(
    zh,
    /5 小时上限 +拦下 5 次\n +被拦时离重置平均还有 2 小时 24 分，最长 4 小时 0 分\n +每周上限 +拦下 0 次/,
  );
  assert.match(zh, /→ 拦住你的是 5 小时上限，不是每周上限。\n +→ 5 次里有 4 次集中在 12 月 6 日到 12 月 9 日。/);
  assert.match(en, /5-hour limit +stopped you 5 times\n +reset was 2h 24m away on average, 4h 00m at most/);
  assert.match(en, /4 of the 5 fell between Dec 6 and Dec 9\./);
  assert.doesNotMatch(zh, /本机日志从/);
  assert.doesNotMatch(zh + en, /\x1b/); // eslint-disable-line no-control-regex -- colors only on a terminal
});

test('T23.1: no conversation, path or id reaches the report or the JSON', (t) => {
  const r = run(logs(t, { 'p/a.jsonl': [rejected(at(6, 15), at(6, 19))] })),
    json = toJSON(r);
  assert.doesNotMatch(JSON.stringify(json) + render(r) + render(r, { lang: 'zh' }) + JSON.stringify(r), /SECRET/);
  assert.deepEqual(Object.keys(json), ['schema', 'from', 'to', 'days', 'logs', 'limits', 'stops', 'unclear']);
  assert.deepEqual(json.stops, [
    { limit: 'five_hour', at: new Date(at(6, 15)).toISOString(), resetsAt: new Date(at(6, 19)).toISOString() },
  ]);
});

test('T23.1: options, language and log locations', () => {
  assert.deepEqual(options([], { LANG: 'zh_CN.UTF-8' }), { days: 30, lang: 'zh', json: false });
  assert.deepEqual(options(['--days', '60', '--lang', 'en', '--json'], { LANG: 'zh_CN' }), {
    days: 60,
    lang: 'en',
    json: true,
  });
  for (const bad of [['--days'], ['--days', '0'], ['--days', '1e9'], ['--lang', 'xx'], ['--help']])
    assert.equal(options(bad, {}), null, bad.join(' '));
  assert.deepEqual(defaultRoots({ CLAUDE_CONFIG_DIR: '/a, /b' }), ['/a', '/b']);
  assert.deepEqual(defaultRoots({}, '/h'), [path.join('/h', '.claude'), path.join('/h', '.config', 'claude')]);
});

test('T23.1: it runs as a file and piped into node, writes nothing, and holds no network code', (t) => {
  const recent = Date.now() - 3600000,
    root = logs(t, { 'p/a.jsonl': [rejected(recent, recent + 1800000)] }),
    env = { ...process.env, CLAUDE_CONFIG_DIR: root },
    before = fs.readdirSync(root, { recursive: true }).sort();
  const file = spawnSync(process.execPath, [SCRIPT, '--json'], { env, encoding: 'utf8' }),
    piped = spawnSync(process.execPath, ['-', '--lang', 'zh'], {
      env,
      encoding: 'utf8',
      input: fs.readFileSync(SCRIPT),
    });
  assert.equal(JSON.parse(file.stdout).stops.length, 1, file.stderr);
  assert.match(piped.stdout, /拦下 1 次/, piped.stderr);
  assert.equal(spawnSync(process.execPath, [SCRIPT, '--nope'], { env }).status, 2);
  assert.deepEqual(fs.readdirSync(root, { recursive: true }).sort(), before);
  const modules = [...fs.readFileSync(SCRIPT, 'utf8').matchAll(/require\('([^']+)'\)/g)].map((m) => m[1]);
  assert.deepEqual(modules, ['node:fs', 'node:os', 'node:path']);
  assert.doesNotMatch(
    fs.readFileSync(SCRIPT, 'utf8'),
    /\bfetch\(|write(File)?Sync|appendFile|createWriteStream|import\(/,
  );
});

test('T23.1: the plugin manifest and command point at the script', () => {
  const plugin = JSON.parse(fs.readFileSync(path.join(DIR, '.claude-plugin', 'plugin.json'), 'utf8')),
    command = fs.readFileSync(path.join(DIR, 'commands', 'limit-checkup.md'), 'utf8');
  assert.deepEqual([plugin.name, plugin.license], ['limit-checkup', 'MIT']);
  assert.match(command, /!`node "\$\{CLAUDE_PLUGIN_ROOT\}\/limit-checkup\.cjs"`/);
  // T23.5: Claude Code registers a plugin command only under its full name; the short one is not found.
  const root = path.join(__dirname, '..'),
    shown = ['CHANGELOG.md', 'README.md', 'README.en.md', 'integrations/limit-checkup/README.md'].flatMap((file) =>
      [...fs.readFileSync(path.join(root, file), 'utf8').matchAll(/`(\/limit-checkup[^`]*)`/g)].map((m) => m[1]),
    );
  assert.ok(shown.length >= 3);
  assert.deepEqual([...new Set(shown)], ['/limit-checkup:limit-checkup']);
});
