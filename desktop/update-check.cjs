// Update check (T5.2): ask the public installer repository which versions exist and tell the user when a newer one
// is out. It only informs: never downloads or installs anything (no signing/notarization, D4). The repository is
// a constant (no user-configurable address); the request carries no identity or device information.
const { log } = require('./logger.cjs');

const REPOSITORY = 'junjunup/TokenUsageAssistant';
// T22.3: the release feed is the first choice: the API allows 60 anonymous requests an hour per address, which a shared
// or proxied connection uses up (403). The API stays as the second choice when the feed gives nothing.
const FEED_URL = `https://github.com/${REPOSITORY}/releases.atom`;
const RELEASES_URL = `https://api.github.com/repos/${REPOSITORY}/releases?per_page=30`;
const PAGE_PREFIX = `https://github.com/${REPOSITORY}/releases/tag/`;
const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;
const MAX_BYTES = 2_000_000;

// x.y.z or x.y.z-beta.N (also -alpha.N / -rc.N). Anything else is ignored. A local development build adds
// -dev.<short commit> (D1) and compares as the version it was built from (T8.6), so it is told about newer releases.
const VERSION = /^(\d+)\.(\d+)\.(\d+)(?:-(alpha|beta|rc)\.(\d+))?(?:-dev\.[0-9a-f]{7,40})?$/;
const STAGES = { alpha: 0, beta: 1, rc: 2 };

/**
 * @param {string} value
 * @returns {number[]|null} [major, minor, patch, stage, n]; a final release sorts after its pre-releases.
 */
function parseVersion(value) {
  const m = VERSION.exec(typeof value === 'string' ? value.replace(/^v/, '') : '');
  if (!m) return null;
  const stage = m[4] ? STAGES[/** @type {'alpha'|'beta'|'rc'} */ (m[4])] : 3;
  return [Number(m[1]), Number(m[2]), Number(m[3]), stage, m[5] ? Number(m[5]) : 0];
}

/**
 * @param {string} a
 * @param {string} b
 * @returns {number} >0 when a is newer than b; NaN when either is not a version.
 */
function compareVersions(a, b) {
  const x = parseVersion(a),
    y = parseVersion(b);
  if (!x || !y) return NaN;
  for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) return x[i] - y[i];
  return 0;
}

/**
 * The newest published (non-draft) release with a valid version tag, from the GitHub releases list.
 * @param {any} releases
 * @returns {{ version: string, url: string } | null}
 */
function newestRelease(releases) {
  if (!Array.isArray(releases)) return null;
  let best = null;
  for (const r of releases) {
    if (!r || r.draft || typeof r.tag_name !== 'string' || !parseVersion(r.tag_name)) continue;
    const version = r.tag_name.replace(/^v/, '');
    if (!best || compareVersions(version, best.version) > 0)
      // The page is built from the constant repository, never taken from the response.
      best = { version, url: PAGE_PREFIX + encodeURIComponent(r.tag_name) };
  }
  return best;
}

/**
 * The releases named in the feed, in the shape of the API's list. Release notes are escaped inside the feed, so an
 * <id> element is always the feed's own.
 * @param {string} xml
 * @returns {{ tag_name: string }[]}
 */
function feedReleases(xml) {
  return [...xml.matchAll(/<id>tag:github\.com,2008:Repository\/\d+\/([^<\s]+)<\/id>/g)].map((m) => ({
    tag_name: m[1],
  }));
}

const SOURCES = [
  {
    url: FEED_URL,
    accept: 'application/atom+xml',
    read: (/** @type {string} */ body) => {
      const releases = feedReleases(body);
      if (!releases.length) throw new Error('empty');
      return releases;
    },
  },
  {
    url: RELEASES_URL,
    accept: 'application/vnd.github+json',
    read: (/** @type {string} */ body) => {
      const releases = JSON.parse(body);
      if (!Array.isArray(releases)) throw new Error('schema');
      return releases;
    },
  },
];

class UpdateChecker {
  /**
   * @param {{ currentVersion: string, fetch: (url: string, init: any) => Promise<any>, now?: () => number,
   *   intervalMs?: number, retryMs?: number, timeoutMs?: number, onChange?: (state: any) => void }} options
   */
  constructor({
    currentVersion,
    fetch,
    now = Date.now,
    intervalMs = DAY,
    retryMs = HOUR,
    timeoutMs = 15000,
    onChange = () => {},
  }) {
    Object.assign(this, { currentVersion, fetch, now, intervalMs, retryMs, timeoutMs, onChange });
    /** @type {ReturnType<typeof setTimeout>|null} */
    this.timer = null;
    this.running = false;
    this.state = { status: 'idle', latest: null, checkedAt: null, failing: false };
  }
  // Check now, then every intervalMs (retryMs after a failure), until stop().
  start() {
    if (this.running) return;
    this.running = true;
    this.check();
  }
  stop() {
    this.running = false;
    if (this.timer) clearTimeout(this.timer);
    this.timer = null;
    this.state = { status: 'idle', latest: null, checkedAt: null, failing: false };
    this.onChange(this.state);
  }
  schedule() {
    if (this.timer) clearTimeout(this.timer);
    const delay = this.state.failing ? this.retryMs : this.intervalMs;
    this.timer = this.running ? setTimeout(() => this.check(), delay) : null;
    this.timer?.unref?.();
  }
  /** @param {typeof SOURCES[number]} source @returns {Promise<any[]|null>} the releases, or null when it failed */
  async request(source) {
    const controller = new AbortController(),
      timeout = setTimeout(() => controller.abort(), this.timeoutMs),
      started = this.now();
    try {
      const response = await this.fetch(source.url, {
        method: 'GET',
        redirect: 'error',
        signal: controller.signal,
        headers: { Accept: source.accept, 'User-Agent': `TokenUsageAssistant/${this.currentVersion}` },
      });
      if (!response.ok) {
        log.info('update', 'http', { status: response.status, durationMs: this.now() - started });
        return null;
      }
      const body = await response.text();
      if (body.length > MAX_BYTES) throw new Error('size');
      return source.read(body);
    } catch {
      log.info('update', 'failed', { durationMs: this.now() - started });
      return null;
    } finally {
      clearTimeout(timeout);
    }
  }
  async check() {
    if (!this.running) return this.state;
    const started = this.now();
    let releases = null;
    for (const source of SOURCES) {
      releases = await this.request(source);
      if (!this.running) return this.state;
      if (releases) break;
    }
    if (releases) {
      const latest = newestRelease(releases),
        newer = !!latest && compareVersions(latest.version, this.currentVersion) > 0;
      this.state = {
        status: newer ? 'available' : 'current',
        latest: newer ? latest : null,
        checkedAt: this.now(),
        failing: false,
      };
      log.info('update', 'checked', { status: newer ? 1 : 0, durationMs: this.now() - started });
      this.onChange(this.state);
    } else if (!this.state.failing) {
      // What was known before stays; the settings row says that the last attempts did not get through.
      this.state = { ...this.state, failing: true };
      this.onChange(this.state);
    }
    this.schedule();
    return this.state;
  }
}

module.exports = {
  UpdateChecker,
  compareVersions,
  parseVersion,
  newestRelease,
  feedReleases,
  REPOSITORY,
  FEED_URL,
  RELEASES_URL,
  PAGE_PREFIX,
};
