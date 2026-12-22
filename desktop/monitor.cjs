const { EventEmitter } = require('node:events');
const { nextDelay, nextReset, AlertTracker, monthlyQuota } = require('./domain.cjs');
const { log } = require('./logger.cjs');
class UsageMonitor extends EventEmitter {
  // minIntervalSeconds: a floor for the refresh interval (Codex uses 120 s, T4.4).
  constructor(
    client,
    { settings, persist = () => {}, notify = () => {}, now = Date.now, minIntervalSeconds = 0 } = {},
  ) {
    super();
    this.minIntervalSeconds = minIntervalSeconds;
    this.paused = false;
    this.client = client;
    this.settings = settings;
    this.persist = persist;
    this.notify = notify;
    this.now = now;
    this.generation = 0;
    this.key = '';
    this.timer = null;
    this.resetTimer = null;
    this.pending = null;
    this.failures = 0;
    this.alerts = new AlertTracker();
    this.rateLimitUntil = 0;
    this.state = { parts: {}, updatedAt: {}, errors: [], fetching: false, status: 'unconfigured', nextRefreshAt: null };
  }
  // The interval actually used: the user's setting, raised to this monitor's floor.
  get intervalSeconds() {
    return Math.max(this.settings?.refreshSeconds || 60, this.minIntervalSeconds);
  }
  // Screen locked (T4.4): stop scheduling and querying; data and status are kept. resume() only clears the
  // flag; the account manager then refreshes all accounts with a stagger.
  pause() {
    this.paused = true;
    clearTimeout(this.timer);
    this.state.nextRefreshAt = null;
    this.emitState();
  }
  resume() {
    this.paused = false;
  }
  snapshot() {
    return structuredClone(this.state);
  }
  emitState() {
    this.emit('change', this.snapshot());
  }
  configure(key, orgId = '', cached = null) {
    this.generation++;
    clearTimeout(this.timer);
    this.pending = null;
    this.failures = 0;
    this.rateLimitUntil = 0;
    this.key = key;
    this.orgId = orgId;
    this.alerts = new AlertTracker(cached?.alerts);
    this.state = {
      parts: cached?.parts || {},
      updatedAt: cached?.updatedAt || {},
      errors: [],
      fetching: false,
      status: key ? 'stale' : 'unconfigured',
      nextRefreshAt: null,
    };
    this.watchReset(true);
    this.emitState();
  }
  // T22.1: when a window's reset time comes, its value stops being current. No query is made: windows that had been
  // reported low or used up are announced once, and the change event makes every surface show the new state.
  // `overdue`: a saved snapshot may hold windows that expired while the app was closed; look at them soon after start.
  watchReset(overdue = false) {
    clearTimeout(this.resetTimer);
    this.resetTimer = null;
    const now = this.now(),
      at = nextReset(this.state.parts.credits, now);
    if (!this.key || (at === null && !overdue)) return;
    const delay = overdue ? 1000 : at - now + 1000;
    this.resetTimer = setTimeout(
      () => {
        if (this.announceResets()) this.save();
        this.watchReset();
        this.emitState();
      },
      Math.min(delay, 2147483647),
    );
    this.resetTimer.unref?.();
  }
  announceResets() {
    const { parts, updatedAt } = this.state,
      before = JSON.stringify(this.alerts.levels);
    for (const notice of this.alerts.expire(parts.credits, updatedAt.credits, this.settings, this.now()))
      this.notify(notice);
    return before !== JSON.stringify(this.alerts.levels);
  }
  save() {
    try {
      this.persist({ parts: this.state.parts, updatedAt: this.state.updatedAt, alerts: this.alerts.levels });
    } catch (e) {
      log.warn('monitor', 'persist-failed', { errno: e?.code });
    }
  }
  updateSettings(settings) {
    this.settings = settings;
    if (this.key && !this.pending)
      this.schedule(
        this.state.status === 'auth-error'
          ? null
          : Math.max(this.intervalSeconds * 1000, this.rateLimitUntil - this.now()),
      );
  }
  receive(result) {
    const now = this.now();
    if (result.clearParts) {
      this.state.parts = {};
      this.state.updatedAt = {};
      this.alerts = new AlertTracker();
    }
    if (
      result.parts.identity &&
      this.state.parts.identity &&
      result.parts.identity.accountId !== this.state.parts.identity.accountId
    ) {
      this.state.parts = {};
      this.state.updatedAt = {};
      this.alerts = new AlertTracker();
    }
    // T22.1: before new values replace them, windows that expired since the last read are announced and re-armed.
    this.announceResets();
    for (const [kind, value] of Object.entries(result.parts)) {
      this.state.parts[kind] = value;
      this.state.updatedAt[kind] = result.observedAt === undefined ? now : result.observedAt;
    }
    this.state.errors = result.errors;
    for (const e of result.errors)
      log.warn('monitor', /^[a-z0-9-]+$/i.test(e.code || '') ? e.code : 'refresh-error', {
        provider: this.client?.provider || 'commandcode',
        stage: e.endpoint,
        status: e.status,
      });
    const hasData = !!this.state.parts.credits || !!this.state.parts.summary || !!this.state.parts.balance,
      received = !!result.parts.credits || !!result.parts.summary || !!result.parts.balance;
    this.state.status = result.errors.some((e) => [401, 403].includes(e.status))
      ? 'auth-error'
      : result.errors.length
        ? received
          ? 'partial'
          : 'offline'
        : hasData
          ? 'connected'
          : 'offline';
    if (result.stale && !result.errors.length) this.state.status = 'stale';
    this.failures = result.errors.length ? this.failures + 1 : 0;
    this.rateLimitUntil = Math.max(
      0,
      ...result.errors.filter((e) => e.status === 429).map((e) => now + Math.max(e.retryAfterMs || 0, 30000)),
    );
    if (result.parts.credits && !result.stale)
      for (const alert of this.alerts.check(result.parts.credits, this.settings, monthlyQuota(this.state), now))
        this.notify(alert);
    // T14.2: balance accounts remind below the user's amount (per currency).
    if (result.parts.balance && !result.stale)
      for (const alert of this.alerts.checkBalance(result.parts.balance, this.settings)) this.notify(alert);
    this.save();
    this.watchReset();
    this.schedule(nextDelay(result.errors, this.failures, this.intervalSeconds));
  }
  schedule(delay) {
    clearTimeout(this.timer);
    if (this.paused) delay = null;
    this.state.nextRefreshAt = delay === null || !this.key ? null : this.now() + delay;
    if (delay !== null && this.key) this.timer = setTimeout(() => this.refresh(), Math.min(delay, 2147483647));
  }
  refresh() {
    if (this.paused) return Promise.resolve(this.snapshot());
    if (!this.key || this.pending) return this.pending || Promise.resolve(this.snapshot());
    if (this.now() < this.rateLimitUntil) {
      this.schedule(this.rateLimitUntil - this.now());
      this.emitState();
      return Promise.resolve(this.snapshot());
    }
    const generation = this.generation;
    clearTimeout(this.timer);
    this.state.fetching = true;
    this.state.nextRefreshAt = null;
    this.emitState();
    const operation = (async () => {
      try {
        const result = await this.client.usage(this.key, this.orgId);
        if (generation !== this.generation) return this.snapshot();
        this.receive(result);
      } catch (e) {
        log.warn('monitor', 'refresh-exception', {
          provider: this.client?.provider || 'commandcode',
          status: e?.status,
        });
        if (generation === this.generation) {
          this.state.status = 'offline';
          this.state.errors = [
            { endpoint: 'connection', status: 0, code: 'network', message: '网络暂时不可用，显示上次成功数据。' },
          ];
          this.failures++;
          this.schedule(nextDelay(this.state.errors, this.failures, this.intervalSeconds));
        }
      } finally {
        if (generation === this.generation) {
          this.state.fetching = false;
          this.pending = null;
          this.emitState();
        }
      }
      return this.snapshot();
    })();
    this.pending = operation;
    return operation;
  }
  dispose() {
    this.generation++;
    clearTimeout(this.timer);
    clearTimeout(this.resetTimer);
    this.pending = null;
    this.key = '';
  }
}
module.exports = { UsageMonitor };
