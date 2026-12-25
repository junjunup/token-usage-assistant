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
// An answer from Claude: the request it belongs to is what tells it from a message Claude Code writes itself.
const replied = (when, extra = {}) => ({ ...said(when, 'SECRET'), requestId: 'req_SECRET', ...extra });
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
    { type: 'five_hour', stops: 2, heldMs: 8.5 * H, longestMs: 4.5 * H },
    { type: 'seven_day', stops: 1, heldMs: 60 * H, longestMs: 60 * H },
    { type: 'seven_day_opus', stops: 1, heldMs: 60 * H, longestMs: 60 * H },
  ]);
  assert.equal(r.heldMs, 68.5 * H, 'hours held by two limits at once count once');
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
  assert.match(render(r, { lang: 'zh' }), /另有 2 条限流记录没写明是哪个上限或什么时候重置，没有计入/);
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
  assert.match(render(quiet, { lang: 'zh' }), /没有被限额拦下的记录。\n +→ 日志从 12 月 20 日才开始有/);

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
    /一共挡了你 12 小时\n\n +5 小时上限 +拦下 5 次\n +挡了 12 小时，最长一次 4 小时\n +每周上限 +拦下 0 次\n\n/,
  );
  assert.match(zh, /→ 拦住你的是 5 小时上限，不是每周上限。\n +→ 5 次里有 4 次集中在 12 月 6 日到 12 月 9 日。/);
  assert.match(
    en,
    /Held you up for 12h in all\n\n +5-hour limit +stopped you 5 times\n +held you up for 12h, 4h at most/,
  );
  assert.match(
    zh,
    /同一个上限在重置前只算拦了一次。\n {2}时间从被拦算到重置，还没重置的算到现在；重置前又用上的，只算到那时（被拦后 10 分钟内的回复不算）；两个上限同时挡着的只算一遍。这段时间里你未必都想用。/,
  );
  assert.match(en, /4 of the 5 fell between Dec 6 and Dec 9\./);
  assert.doesNotMatch(zh, /日志从/);
  assert.doesNotMatch(zh + en, /\x1b/); // eslint-disable-line no-control-regex -- colors only on a terminal
});

test('T23.1: no conversation, path or id reaches the report or the JSON', (t) => {
  const r = run(logs(t, { 'p/a.jsonl': [rejected(at(6, 15), at(6, 19)), replied(at(6, 19, 5))] })),
    json = toJSON(r);
  assert.doesNotMatch(JSON.stringify(json) + render(r) + render(r, { lang: 'zh' }) + JSON.stringify(r), /SECRET/);
  assert.deepEqual(Object.keys(json), ['schema', 'from', 'to', 'days', 'logs', 'heldMs', 'limits', 'stops', 'unclear']);
  const iso = (...a) => new Date(at(...a)).toISOString();
  assert.deepEqual(json.stops, [
    { limit: 'five_hour', at: iso(6, 15), resetsAt: iso(6, 19), heldUntil: iso(6, 19), backAt: iso(6, 19, 5) },
  ]);
});

test('T24.1: a stop lasts until the reset, or until Claude answered again before it', (t) => {
  const M = 60000,
    one = (...rows) => run(logs(t, { 'p/a.jsonl': [rejected(at(6, 15), at(6, 19)), ...rows] }));
  const quiet = one(replied(at(6, 14, 59)), replied(at(6, 15, 9)), replied(at(6, 20)));
  assert.deepEqual(
    [quiet.heldMs, quiet.stops[0].early],
    [240 * M, false],
    'answers already on their way do not end it',
  );
  const early = one(replied(at(6, 15, 9)), replied(at(6, 15, 35)), replied(at(6, 18)));
  assert.deepEqual([early.heldMs, early.stops[0].early, early.stops[0].backAt], [35 * M, true, at(6, 15, 35)]);
  assert.match(
    render(early, { lang: 'zh' }),
    /挡了 35 分\n[\s\S]*有 1 次没等到重置就又用上了（例如换了模型或用了额外用量），只算到那时/,
  );
  assert.match(render(early), /Once you were using Claude again before the reset/);
  // None of these is an answer from Claude.
  const own = { ...replied(at(6, 16)), requestId: undefined };
  const silent = one(own, replied(at(6, 16), { error: 'server_error' }), replied(at(6, 16), { type: 'user' }), {
    type: 'progress',
    timestamp: new Date(at(6, 16)).toISOString(),
    data: { message: replied(at(6, 16)) },
  });
  assert.deepEqual([silent.heldMs, silent.stops[0].backAt], [240 * M, null]);
});

test('T24.1: time still to come is not counted; coming back right after the reset is stated as a fact', (t) => {
  const M = 60000,
    waiting = run(logs(t, { 'p/a.jsonl': [rejected(at(22, 11), at(22, 15))] }));
  assert.deepEqual([waiting.heldMs, waiting.stops[0].heldUntil], [60 * M, at(22, 15)]);
  const r = run(
    logs(t, {
      'p/a.jsonl': [6, 7, 8].flatMap((d, i) => [rejected(at(d, 14), at(d, 16)), replied(at(d, 16, [10, 11, 2][i]))]),
    }),
  );
  assert.match(render(r, { lang: 'zh' }), /3 次里有 2 次，重置后 10 分钟内就又用上了/);
  assert.match(render(r), /2 of the 3 times Claude was in use again within 10 minutes of the reset/);
  assert.doesNotMatch(render(waiting, { lang: 'zh' }), /10 分钟内就又用上了/);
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
