const test = require('node:test'),
  assert = require('node:assert/strict'),
  fs = require('node:fs'),
  path = require('node:path');
const {
  UpdateChecker,
  compareVersions,
  newestRelease,
  feedReleases,
  FEED_URL,
  RELEASES_URL,
  PAGE_PREFIX,
} = require('../desktop/update-check.cjs');
const { DEFAULT_SETTINGS, patchSettings } = require('../desktop/domain.cjs');

test('versions compare by semver, beta numbers numerically, finals after their betas', () => {
  assert.ok(compareVersions('1.8.0-beta.8', '1.8.0-beta.7') > 0);
  assert.ok(compareVersions('1.8.0-beta.10', '1.8.0-beta.9') > 0);
  assert.ok(compareVersions('1.8.0', '1.8.0-beta.9') > 0);
  assert.ok(compareVersions('1.9.0-beta.1', '1.8.0') > 0);
  assert.ok(compareVersions('1.8.0-rc.1', '1.8.0-beta.9') > 0);
  assert.equal(compareVersions('v1.8.0-beta.7', '1.8.0-beta.7'), 0);
  assert.ok(Number.isNaN(compareVersions('1.8', '1.8.0')));
  assert.ok(Number.isNaN(compareVersions('1.8.0-beta', '1.8.0')));
});

test('the newest non-draft release wins and its page is built from the constant repository', () => {
  const latest = newestRelease([
    { tag_name: 'v1.8.0-beta.7', html_url: 'https://evil.example/x' },
    { tag_name: 'v1.8.0-beta.9', draft: true },
    { tag_name: 'v1.8.0-beta.10' },
    { tag_name: 'nightly' },
    null,
  ]);
  assert.deepEqual(latest, { version: '1.8.0-beta.10', url: PAGE_PREFIX + 'v1.8.0-beta.10' });
  assert.equal(PAGE_PREFIX, 'https://github.com/junjunup/TokenUsageAssistant/releases/tag/');
  assert.equal(newestRelease({ message: 'rate limited' }), null);
  assert.equal(newestRelease([]), null);
});

const reply = (status, body) => ({ ok: status >= 200 && status < 300, status, text: async () => JSON.stringify(body) });
const feed = (...tags) => ({
  ok: true,
  status: 200,
  text: async () =>
    '<?xml version="1.0"?><feed><id>tag:github.com,2008:https://github.com/junjunup/TokenUsageAssistant/releases</id>' +
    tags
      .map(
        (tag) =>
          `<entry><id>tag:github.com,2008:Repository/1420101843/${tag}</id><content type="html">&lt;id&gt;tag:github.com,2008:Repository/1/v9.9.9&lt;/id&gt;</content></entry>`,
      )
      .join('') +
    '</feed>',
});

test('T22.3: the feed names the releases; escaped release notes cannot add one', async () => {
  assert.deepEqual(feedReleases(await feed('v1.8.0-beta.9', 'v1.8.0-beta.10').text()), [
    { tag_name: 'v1.8.0-beta.9' },
    { tag_name: 'v1.8.0-beta.10' },
  ]);
  assert.deepEqual(feedReleases('<html>sign in</html>'), []);
});

test('the request carries no identity: fixed URL, Accept and User-Agent only, no redirects', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const calls = [];
  const checker = new UpdateChecker({
    currentVersion: '1.8.0-beta.7',
    fetch: async (url, init) => {
      calls.push([url, init]);
      return url === FEED_URL ? reply(503, {}) : reply(200, [{ tag_name: 'v1.8.0-beta.8' }]);
    },
  });
  t.after(() => checker.stop());
  checker.running = true;
  const state = await checker.check();
  assert.deepEqual(
    calls.map(([url]) => url),
    [FEED_URL, RELEASES_URL],
    'the API is asked only when the feed gives nothing',
  );
  assert.equal(FEED_URL, 'https://github.com/junjunup/TokenUsageAssistant/releases.atom');
  assert.equal(RELEASES_URL, 'https://api.github.com/repos/junjunup/TokenUsageAssistant/releases?per_page=30');
  for (const [, init] of calls) {
    assert.equal(init.method, 'GET');
    assert.equal(init.redirect, 'error');
    assert.deepEqual(Object.keys(init.headers).sort(), ['Accept', 'User-Agent']);
    assert.equal(init.headers['User-Agent'], 'TokenUsageAssistant/1.8.0-beta.7');
  }
  assert.equal(state.status, 'available');
  assert.deepEqual(state.latest, { version: '1.8.0-beta.8', url: PAGE_PREFIX + 'v1.8.0-beta.8' });
});

test('checks at start and every 24 h; a failure is flagged and retried after an hour; stop ends it', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const fail = {
    limited: () => reply(403, { message: 'rate limited' }),
    offline: () => {
      throw new Error('offline');
    },
    garbled: () => ({ ok: true, status: 200, text: async () => 'not json' }),
  };
  // One entry per check: what the feed and then the API answer.
  const answers = [
    [fail.limited, fail.limited],
    [fail.offline, fail.offline],
    [fail.garbled, fail.garbled],
    [() => feed('v1.8.0-beta.7', 'v1.8.0-beta.6')],
    [fail.offline, fail.limited],
    [fail.garbled, () => reply(200, [{ tag_name: 'v1.8.0-beta.8' }])],
  ];
  let checks = 0,
    now = 1000;
  const changes = [],
    asked = [];
  const checker = new UpdateChecker({
    currentVersion: '1.8.0-beta.7',
    now: () => now,
    fetch: async (url) => {
      if (url === FEED_URL) checks++;
      asked.push(url);
      return answers[checks - 1][url === FEED_URL ? 0 : 1]();
    },
    onChange: (s) => changes.push(s.status + (s.failing ? ' failing' : '')),
  });
  const HOUR = 60 * 60 * 1000;
  const pass = async (ms) => {
    now += ms;
    t.mock.timers.tick(ms);
    for (let i = 0; i < 40; i++) await Promise.resolve();
  };
  checker.start();
  await pass(0);
  assert.equal(checks, 1);
  assert.deepEqual([checker.state.status, checker.state.failing, checker.state.checkedAt], ['idle', true, null]);
  await pass(HOUR - 1);
  assert.equal(checks, 1, 'not before an hour');
  await pass(1);
  await pass(HOUR);
  assert.equal(checks, 3);
  await pass(HOUR);
  const checkedAt = now;
  assert.deepEqual(checker.state, { status: 'current', latest: null, checkedAt, failing: false });
  assert.equal(asked.length, 7, 'the feed answered: the API is not asked');
  await pass(24 * HOUR - 1);
  assert.equal(checks, 4, 'after a success the next check is a day later');
  await pass(1);
  assert.equal(checks, 5);
  assert.deepEqual(
    checker.state,
    { status: 'current', latest: null, checkedAt, failing: true },
    'a failure keeps the last answer and its time',
  );
  await pass(HOUR);
  assert.deepEqual([checker.state.status, checker.state.failing], ['available', false]);
  checker.stop();
  await pass(48 * HOUR);
  assert.equal(checks, 6, 'no request after stop');
  assert.deepEqual(changes, ['idle failing', 'current', 'current failing', 'available', 'idle']);
});

test('the update check is a default-on, user-switchable setting and is wired main-window-only', () => {
  assert.equal(DEFAULT_SETTINGS.updateCheck, true);
  assert.equal(patchSettings(DEFAULT_SETTINGS, { updateCheck: false }).updateCheck, false);
  assert.throws(() => patchSettings(DEFAULT_SETTINGS, { updateCheck: 'yes' }));
  const main = fs.readFileSync(path.join(__dirname, '..', 'desktop', 'main.cjs'), 'utf8');
  assert.match(main, /handle\('assistant:open-update', \(event\) => \{\n {4}mainOnly\(event\);/);
  assert.match(main, /url\?\.startsWith\(PAGE_PREFIX\)\) return shell\.openExternal\(url\)/);
  assert.match(main, /if \(settings\.updateCheck && !smoke\) updates\.start\(\);/);
});

// T8.6: a local development build (x.y.z-beta.N-dev.<commit>) compares as the version it was built from.
test('T8.6: development builds compare as their base version and are told about newer releases', async () => {
  const { parseVersion } = require('../desktop/update-check.cjs');
  assert.deepEqual(parseVersion('1.9.0-beta.2-dev.0b82765'), parseVersion('1.9.0-beta.2'));
  assert.ok(compareVersions('1.9.0-beta.3', '1.9.0-beta.2-dev.0b82765') > 0);
  assert.equal(compareVersions('1.9.0-beta.2', '1.9.0-beta.2-dev.0b82765'), 0);
  assert.ok(compareVersions('1.9.0-beta.1', '1.9.0-beta.2-dev.0b82765') < 0);
  assert.equal(parseVersion('1.9.0-beta.2-dev.XYZ'), null);
  assert.equal(parseVersion('1.9.0-beta.2-dev.'), null);
  const checker = new UpdateChecker({
    currentVersion: '1.9.0-beta.2-dev.0b82765',
    fetch: async () => reply(200, [{ tag_name: 'v1.9.0-beta.3' }, { tag_name: 'v1.9.0-beta.2' }]),
  });
  checker.running = true; // check() without start(): no timer is scheduled
  const state = await checker.check();
  checker.stop();
  assert.equal(state.status, 'available');
  assert.equal(state.latest.version, '1.9.0-beta.3');
});
