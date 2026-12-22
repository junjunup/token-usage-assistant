// T22.1: a quota window whose reset time has passed keeps no current value on any surface, and the user is told once
// that the reset time came. Nothing is estimated: the new window's value is only what the platform reports next.
const test = require('node:test');
const assert = require('node:assert/strict');
const {
  windowExpired,
  currentParts,
  nextReset,
  quotaStatus,
  resetDescription,
  AlertTracker,
  DEFAULT_SETTINGS,
} = require('../desktop/domain.cjs');
const { menubarStatus } = require('../desktop/menubar-status.cjs');
const { accountOverview, trayTooltip } = require('../desktop/account-overview.cjs');
const { panelState } = require('../desktop/menubar-panel.cjs');
const { statusSnapshot } = require('../desktop/status-snapshot.cjs');
const { UsageMonitor } = require('../desktop/monitor.cjs');

const NOW = Date.UTC(2026, 11, 22, 12),
  MIN = 60000,
  H = 60 * MIN;
const settings = { ...DEFAULT_SETTINGS, threshold: 20, notifications: true };
const win = (id, label, remainingPercent, resetAt, extra = {}) => ({
  id,
  label,
  group: 'Claude Code',
  applicable: true,
  used: null,
  cap: null,
  remainingPercent,
  usedPercent: 100 - remainingPercent,
  resetAt,
  resetState: 'scheduled',
  unlimited: false,
  exceeded: remainingPercent === 0,
  ...extra,
});
const claude = (windows, observedAt, extra = {}) => ({
  id: 'claude',
  label: 'Claude',
  provider: 'claude',
  active: true,
  capabilities: { quota: true, balance: false },
  status: 'stale',
  parts: { credits: { windows } },
  updatedAt: { credits: observedAt },
  ...extra,
});
const usedUp = () => [win('five', '5 小时窗口', 0, NOW - 20 * H), win('week', '每周窗口', 58, NOW + 48 * H)];
// What AccountManager.summaries() hands to every surface.
const seen = (a) => ({ ...a, parts: currentParts(a.parts, a.updatedAt, NOW) });

test('T22.1: only a value read before a reset that has passed is expired', () => {
  const w = win('five', '5 小时窗口', 0, NOW - 1);
  assert.equal(windowExpired(w, NOW - H, NOW), true);
  assert.equal(windowExpired(w, undefined, NOW), true, 'an unknown read time counts as before the reset');
  assert.equal(windowExpired(w, NOW, NOW), false, "read after the reset: the platform's own current answer");
  assert.equal(windowExpired({ ...w, resetAt: NOW + 1 }, NOW - H, NOW), false);
  assert.equal(windowExpired({ ...w, resetAt: null }, NOW - H, NOW), false, 'no reset time: nothing to conclude');
  assert.equal(windowExpired({ ...w, unlimited: true }, NOW - H, NOW), false);
  assert.equal(windowExpired(null, NOW - H, NOW), false);
});

test('T22.1: the value becomes unknown, never 0 or 100 %, and the stored snapshot is untouched', () => {
  const a = claude(usedUp(), NOW - 21 * H),
    before = JSON.stringify(a);
  const [five, week] = seen(a).parts.credits.windows;
  assert.deepEqual(
    [five.remainingPercent, five.usedPercent, five.used, five.exceeded, five.resetState],
    [null, null, null, false, 'expired'],
  );
  assert.equal(five.resetAt, NOW - 20 * H, 'the platform reset time stays');
  assert.equal(week.remainingPercent, 58, 'a window still running keeps its value');
  assert.equal(JSON.stringify(a), before);
  assert.equal(resetDescription(five, NOW), '本窗口已到期 · 等待用量同步');
  const parts = { credits: { windows: [win('week', '每周窗口', 58, NOW + H)] } };
  assert.equal(currentParts(parts, { credits: NOW }, NOW), parts, 'nothing expired: the same object');
  assert.equal(currentParts(undefined, undefined, NOW), undefined);
  // Command Code's five / week pair.
  const cc = currentParts(
    { credits: { five: win('five', '', 0, NOW - 1), week: win('week', '', 40, NOW + H), monthly: 5 } },
    { credits: NOW - H },
    NOW,
  ).credits;
  assert.deepEqual(
    [cc.five.remainingPercent, cc.five.exceeded, cc.week.remainingPercent, cc.monthly],
    [null, false, 40, 5],
  );
});

test('T22.1: an expired window neither alerts nor leads on the menu bar, overview, panel, tray and command line', () => {
  const other = claude([win('w', '每周窗口', 40, NOW + H)], NOW, {
    id: 'glm',
    label: 'GLM',
    provider: 'glm',
    active: false,
    status: 'connected',
  });
  const list = [claude(usedUp(), NOW - 21 * H), other];
  // The bug this fixes: with the stored values, the old 0 % is red and first.
  assert.deepEqual([menubarStatus(list, settings).text, menubarStatus(list, settings).tone], ['0%', 'red']);
  const now = list.map(seen),
    bar = menubarStatus(now, settings);
  assert.deepEqual([bar.accountLabel, bar.text, bar.tone], ['GLM', '40%', 'normal']);
  const overview = accountOverview(now, settings);
  assert.equal(overview.attention, 0);
  assert.deepEqual(
    overview.rows.map((r) => [r.id, r.focus.text]),
    [
      ['glm', '40%'],
      ['claude', '58%'],
    ],
  );
  const panel = panelState(now, settings).accounts.find((a) => a.id === 'claude');
  assert.deepEqual(
    panel.rows.map((r) => [r.text, r.tone]),
    [
      ['—', 'normal'],
      ['58%', 'normal'],
    ],
  );
  assert.doesNotMatch(trayTooltip(overview), / 0%/);
  const five = statusSnapshot(now, settings, NOW).accounts.find((a) => a.id === 'claude').windows[0];
  assert.deepEqual([five.state, five.remainingPercent, five.exceeded, five.alert], ['expired', null, false, 'normal']);
  // Every window expired: a dash, not a number.
  const alone = menubarStatus([seen(claude([win('five', '5 小时窗口', 0, NOW - H)], NOW - 2 * H))], settings);
  assert.deepEqual([alone.text, alone.tone, alone.ring], ['—', 'normal', null]);
});

test('T22.1: the quota status says the reset time came; a window that is really low still wins', () => {
  const state = (windows) => ({
    hasCredential: true,
    capabilities: { quota: true, balance: false },
    settings,
    data: {
      status: 'connected',
      updatedAt: {},
      parts: currentParts({ credits: { windows } }, { credits: NOW - 21 * H }, NOW),
    },
  });
  assert.deepEqual(quotaStatus(state(usedUp())), ['已到重置时间 · 等待新数据', 'neutral']);
  const low = [win('five', '5 小时窗口', 0, NOW - H), win('week', '每周窗口', 10, NOW + H)];
  assert.deepEqual(quotaStatus(state(low)), ['额度偏低', 'amber']);
});

test('T22.1: the reset is announced once, only for windows that had alerted, and re-arms the next window', () => {
  const tracker = new AlertTracker(),
    credits = { windows: usedUp() },
    read = NOW - 21 * H;
  assert.equal(tracker.check(credits, settings, null, read).length, 1);
  assert.deepEqual(tracker.expire(credits, read, settings, NOW - 20 * H - 1), [], 'not before the reset time');
  assert.deepEqual(tracker.expire(credits, read, settings, NOW - 20 * H + MIN), [
    { key: 'five', label: 'Claude Code · 5 小时窗口', reset: true, resetAt: NOW - 20 * H },
  ]);
  assert.deepEqual(tracker.expire(credits, read, settings, NOW), [], 'once');
  const next = { windows: [win('five', '5 小时窗口', 0, NOW + 5 * H)] };
  assert.equal(tracker.check(next, settings, null, NOW).length, 1, 'a new window used up alerts again');
  // Never low: no announcement. Notifications off, or long past: silent, and still re-armed.
  const calm = new AlertTracker();
  calm.check({ windows: [win('five', '5 小时窗口', 80, NOW - H)] }, settings, null, NOW - 2 * H);
  assert.deepEqual(calm.expire({ windows: [win('five', '5 小时窗口', 80, NOW - H)] }, NOW - 2 * H, settings, NOW), []);
  for (const [prefs, at] of [
    [{ ...settings, notifications: false }, NOW - 20 * H + MIN],
    [settings, NOW],
  ]) {
    const quiet = new AlertTracker({ five: 2 });
    assert.deepEqual(quiet.expire(credits, read, prefs, at), []);
    assert.equal(quiet.levels.five, 0);
  }
  // The platform still answering with the old window right after the reset does not alert a second time.
  assert.deepEqual(
    new AlertTracker().check({ windows: [win('five', '5 小时窗口', 0, NOW - 1)] }, settings, null, NOW),
    [],
  );
});

test('T22.1: the monitor watches the reset time by itself, without a query, and also while the screen is locked', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  let now = NOW,
    queries = 0;
  const notices = [],
    saved = [],
    credits = { windows: [win('five', '5 小时窗口', 0, NOW + 10 * MIN), win('week', '每周窗口', 58, NOW + 48 * H)] };
  const monitor = new UsageMonitor(
    { provider: 'claude', usage: async () => (queries++, { parts: { credits }, errors: [], observedAt: NOW }) },
    {
      settings: { ...settings, refreshSeconds: 300 },
      now: () => now,
      notify: (a) => notices.push(a),
      persist: (v) => saved.push(v),
    },
  );
  t.after(() => monitor.dispose());
  assert.equal(nextReset(credits, now), NOW + 10 * MIN);
  monitor.configure('key');
  await monitor.refresh();
  assert.deepEqual(
    notices.map((n) => n.level),
    [2],
  );
  monitor.pause();
  let changes = 0;
  monitor.on('change', () => changes++);
  now = NOW + 10 * MIN + 1000;
  t.mock.timers.tick(10 * MIN + 1000);
  assert.equal(notices.length, 2);
  assert.equal(notices[1].reset, true);
  assert.equal(changes, 1, 'surfaces are told to redraw');
  assert.equal(saved.at(-1).alerts.five, 0, 'remembered across a restart');
  assert.equal(queries, 1, 'no query is made for this');
  now = NOW + 20 * MIN;
  t.mock.timers.tick(10 * MIN);
  assert.equal(notices.length, 2, 'announced once');
});

test('T22.1: a reset that passed while the app was closed is announced after start when recent', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const notices = [];
  const monitor = new UsageMonitor(
    { provider: 'claude', usage: async () => ({ parts: {}, errors: [] }) },
    { settings, now: () => NOW, notify: (a) => notices.push(a) },
  );
  t.after(() => monitor.dispose());
  monitor.configure('key', '', {
    parts: { credits: { windows: [win('five', '5 小时窗口', 0, NOW - H)] } },
    updatedAt: { credits: NOW - 2 * H },
    alerts: { five: 2 },
  });
  t.mock.timers.tick(1000);
  assert.deepEqual(
    notices.map((n) => [n.key, n.reset]),
    [['five', true]],
  );
});
