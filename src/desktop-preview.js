import { version } from '../package.json';
import { demoAnalytics, demoPrices } from './preview-analytics.js';
import { previewIsEnglish, previewLanguage, sampleName } from './preview-language.js';
import { demoTools } from './tools-preview.js';
import { fixtureBody } from './generated/provider-fixture.js';
import {
  normalizeGlm,
  normalizeMiniMax,
  normalizeVolcengine,
  normalizeOpenCodeGo,
  normalizeOpenRouter,
  normalizeKimiCode,
  normalizeZenMux,
  quota,
} from './generated/provider-domain.js';
import {
  normalizeDeepSeek,
  normalizeKimi,
  normalizeKimiAdmin,
  normalizeSiliconFlow,
  normalizeStepFun,
  normalizeZenMuxBalance,
} from './generated/balance-domain.js';
import { PROVIDERS } from './generated/provider-catalog.js';
import { panelState, paceLine } from './generated/menubar-panel.js';
import { currentParts } from './generated/domain.js';
import { accountOverview } from './generated/account-overview.js';
const now = Date.now();
let state = {
  version: '1.2.0',
  analyticsRevision: 0,
  hasCredential: true,
  credentialIssue: '',
  connecting: false,
  packaged: false,
  // ?platform=win32 previews the Windows-only parts (T11.2 tray settings and the pin note).
  platform: new URLSearchParams(location.search).get('platform') === 'win32' ? 'win32' : 'preview',
  settings: {
    // ?theme=dark opens the preview (including ?surface=widget) in the dark theme, like the panel preview.
    theme: new URLSearchParams(location.search).get('theme') === 'dark' ? 'dark' : 'light',
    refreshSeconds: 60,
    threshold: 20,
    balanceThresholdCNY: '',
    balanceThresholdUSD: '',
    // T14.4: ?lang=en|zh previews a language (default: follow the browser).
    language: previewLanguage,
    notifications: true,
    floating: false,
    pinned: true,
    launchAtLogin: false,
    widgetExpanded: false,
  },
  data: {
    parts: {
      identity: { label: previewIsEnglish ? 'Demo account' : '演示账户', scope: 'personal' },
      credits: {
        five: { used: 32, cap: 100, remainingPercent: 68, usedPercent: 32, resetAt: now + 8314000 },
        week: { used: 58, cap: 100, remainingPercent: 42, usedPercent: 58, resetAt: now + 223200000 },
        monthly: 175.4,
        purchased: 0,
        free: 0,
      },
      summary: {
        input: 10200000,
        output: 2600000,
        total: 12800000,
        requests: 284,
        cost: 24.6,
        successRate: 98.2,
        funding: { monthly: 24.6, purchased: 0, free: 0 },
        scope: 'billing',
        periodStart: new Date(new Date().getFullYear(), new Date().getMonth(), 1).getTime(),
        periodEnd: new Date(new Date().getFullYear(), new Date().getMonth() + 1, 1).getTime(),
      },
      subscription: {
        active: true,
        planId: '演示套餐',
        end: new Date(new Date().getFullYear(), new Date().getMonth() + 1, 1).getTime(),
        start: new Date(new Date().getFullYear(), new Date().getMonth(), 1).getTime(),
      },
    },
    errors: [],
    updatedAt: { credits: now, summary: now },
    fetching: false,
    status: 'connected',
    nextRefreshAt: now + 60000,
  },
};
if (new URLSearchParams(location.search).get('desktop-preview') === 'empty')
  state = {
    ...state,
    hasCredential: false,
    data: { ...state.data, parts: {}, updatedAt: {}, status: 'unconfigured', nextRefreshAt: null },
  };
const scenario = new URLSearchParams(location.search).get('scenario');
if (scenario === 'monthly-empty') {
  state.data.parts.credits.monthly = 0;
  state.data.parts.credits.five = {
    ...state.data.parts.credits.five,
    used: 0,
    usedPercent: 0,
    remainingPercent: 100,
    resetAt: null,
    resetState: 'idle',
  };
  state.data.parts.summary.funding = { monthly: 200, purchased: 0, free: 0 };
}
// T9.3: an idle window (resetAt=0) that already reports usage, and a nearly used-up weekly window.
if (scenario === 'idle-used') {
  state.data.parts.credits.five = {
    ...state.data.parts.credits.five,
    used: 3,
    usedPercent: 3,
    remainingPercent: 97,
    resetAt: null,
    resetState: 'idle',
  };
  state.data.parts.credits.week = {
    ...state.data.parts.credits.week,
    used: 99.6,
    usedPercent: 99.6,
    remainingPercent: 0.4,
  };
}
// T20.1 (D27 ①): a cancelled plan — no subscription, unlimited windows, every credit zero.
if (scenario === 'cancelled') {
  const unlimited = {
    used: null,
    cap: null,
    remainingPercent: null,
    usedPercent: null,
    resetAt: null,
    resetState: 'unlimited',
    unlimited: true,
    exceeded: false,
  };
  state.data.parts.credits = { five: unlimited, week: unlimited, monthly: 0, purchased: 0, free: 0, total: 0 };
  state.data.parts.subscription = { active: false, status: 'none', planId: null, start: null, end: null };
  state.data.parts.summary = { ...state.data.parts.summary, scope: 'history', periodStart: null, periodEnd: null };
}
if (scenario === 'reset-missing')
  state.data.parts.credits.five = { ...state.data.parts.credits.five, resetAt: null, resetState: 'unknown' };
const snapshots = { commandcode: structuredClone(state.data) };
for (const [provider, normalize] of Object.entries({
  glm: normalizeGlm,
  minimax: normalizeMiniMax,
  volcengine: normalizeVolcengine,
  // OpenCode Go (beta.5) was missing here, so selecting its preview account blanked the page.
  'opencode-go': normalizeOpenCodeGo,
  // T10.2: an OpenRouter key with a monthly limit and one member budget (official example shape).
  openrouter: normalizeOpenRouter,
  // T12.2: Kimi Code ratio pools (shape documented by third-party tools; no official sample).
  'kimi-code': normalizeKimiCode,
  // T13.3: ZenMux subscription windows (official Management API example shape).
  zenmux: normalizeZenMux,
})) {
  snapshots[provider] = {
    parts: { credits: normalize(fixtureBody(provider, now), now) },
    errors: [],
    updatedAt: { credits: now },
    fetching: false,
    status: 'connected',
    nextRefreshAt: now + 60000,
  };
}
for (const provider of ['codex', 'claude'])
  snapshots[provider] = {
    parts: {
      credits: {
        windows: [
          quota({
            id: provider + ':five',
            label: '5 小时窗口',
            group: provider === 'codex' ? 'Codex' : 'Claude Code',
            remainingPercent: 77,
            resetAt: now + 7200000,
          }),
          quota({
            id: provider + ':week',
            label: '每周窗口',
            group: provider === 'codex' ? 'Codex' : 'Claude Code',
            remainingPercent: 58,
            resetAt: now + 250000000,
          }),
        ],
        planName: provider === 'codex' ? 'ChatGPT Pro' : 'Claude 本机订阅观察',
        note: '浏览器示例数据；额度与本机工具明细分别展示。',
      },
    },
    errors: [],
    updatedAt: { credits: now },
    fetching: false,
    status: provider === 'claude' ? 'stale' : 'connected',
    nextRefreshAt: now + 60000,
  };
snapshots.deepseek = {
  parts: { balance: normalizeDeepSeek(fixtureBody('deepseek')) },
  errors: [],
  updatedAt: { balance: now },
  fetching: false,
  status: 'connected',
  nextRefreshAt: now + 60000,
};
// T13.3: SiliconFlow (China site), StepFun and ZenMux pay-as-you-go balances from the official reference examples.
for (const [provider, balance] of [
  ['siliconflow', () => normalizeSiliconFlow(fixtureBody('siliconflow'), 'CNY')],
  // T21.2: the Kimi organization balance read with an Admin key (China site).
  ['kimi-admin', () => normalizeKimiAdmin(fixtureBody('kimi-admin'), 'CNY')],
  ['stepfun', () => normalizeStepFun(fixtureBody('stepfun'))],
  ['zenmux-payg', () => normalizeZenMuxBalance(fixtureBody('zenmux-payg'))],
])
  snapshots[provider] = {
    parts: { balance: balance() },
    errors: [],
    updatedAt: { balance: now },
    fetching: false,
    status: 'connected',
    nextRefreshAt: now + 60000,
  };
// T10.1: Kimi open platform, China site (CNY), from the official sample response.
snapshots.kimi = {
  parts: { balance: normalizeKimi(fixtureBody('kimi'), 'CNY') },
  errors: [],
  updatedAt: { balance: now },
  fetching: false,
  status: 'connected',
  nextRefreshAt: now + 60000,
};
state.version = version;
// T7.10: ?desktop-preview=panel-unsynced shows the Claude account as connected but never synced.
// T22.1 (?desktop-preview=window-expired): Claude's 5-hour window was used up and its reset time has since passed.
if (new URLSearchParams(location.search).get('desktop-preview') === 'window-expired') {
  const five = snapshots.claude.parts.credits.windows[0];
  Object.assign(five, { remainingPercent: 0, usedPercent: 100, exceeded: true, resetAt: now - 1200000 });
  snapshots.claude.updatedAt = { credits: now - 7200000 };
}
if (new URLSearchParams(location.search).get('desktop-preview') === 'panel-unsynced' && snapshots.claude) {
  snapshots.claude.parts = {};
  snapshots.claude.updatedAt = {};
}
if (new URLSearchParams(location.search).get('platform') === 'darwin') state.platform = 'darwin';
state.associations = { groups: [], rules: [], issue: '' };
// T6.2: ?desktop-preview=coverage shows the coverage report with one grouped account and gaps.
const coveragePreview = new URLSearchParams(location.search).get('desktop-preview') === 'coverage';
if (coveragePreview)
  state.associations = {
    issue: '',
    groups: [
      {
        id: 'preview-group',
        label: sampleName('Command Code'),
        valid: true,
        message: '',
        memberIds: ['commandcode'],
        primaryId: 'commandcode',
        period: null,
      },
    ],
    rules: [
      {
        id: 'preview-rule-zcode',
        groupId: 'preview-group',
        sourceId: 'preview-zcode',
        provider: '',
        model: '',
        from: now - 6 * 3600000,
        to: null,
        valid: true,
      },
      {
        id: 'preview-rule-harness',
        groupId: 'preview-group',
        sourceId: 'preview-harness',
        provider: 'deepseek',
        model: '',
        from: now - 3 * 3600000,
        to: null,
        valid: false,
        message: '来源文件已替换，需要重新确认',
      },
    ],
  };
function coverageDemo(query) {
  const start = new Date(new Date(now).setHours(0, 0, 0, 0)).getTime();
  return {
    source: 'reconciliation',
    available: false,
    difference: null,
    errorRate: null,
    range: { id: query.range, start, end: now },
    reasons: [
      '部分关联需要重新确认，相关记录不会归入账户。',
      '平台汇总与工具记录的起止时间未严格对齐，当前汇总仅供参考。',
      '平台汇总的请求统计口径与本机已报告用量口径尚未确认一致。',
      '本机采集不能证明覆盖该账户在所有设备和工具上的完整用量。',
      '工具记录为空或部分记录缺少用量，缺失值不能计为零。',
      '工具费用来自本机单价估算，不作为平台实际账单核对。',
    ],
    platform: {
      connectionLabel: sampleName('Command Code'),
      memberCount: 1,
      status: 'connected',
      updatedAt: now,
      kind: 'summary',
      summary: { total: 12800000, cost: 24.6, period: { start: start - 86400000 * 3, end: now } },
    },
    tools: {
      updatedAt: now,
      summary: { knownTokens: 3420000, missingTokenRequests: 3, costsByCurrency: { USD: { knownCost: 6.82 } } },
      association: { linkedRecords: 184, unlinkedRecords: 41, ambiguousRecords: 0, invalidRecords: 12 },
      sourceReports: [
        {
          id: 'preview-zcode',
          label: sampleName('Zcode'),
          status: 'ready',
          missingUsage: 3,
          associationCoverage: { start: now - 5.6 * 3600000, end: now - 120000 },
        },
        {
          id: 'preview-codex',
          label: sampleName('Codex'),
          status: 'ready',
          missingUsage: 0,
          contract: 'partial',
          missing: ['推理 Token'],
          associationCoverage: { start: now - 4 * 3600000, end: now - 300000 },
        },
        {
          id: 'preview-harness',
          label: sampleName('Harness'),
          status: 'stale',
          missingUsage: 0,
          partialLine: true,
          associationCoverage: { start: null, end: null },
        },
      ],
    },
    association: { linkedRecords: 184, unlinkedRecords: 41, ambiguousRecords: 0, invalidRecords: 12 },
    rules: state.associations.rules,
  };
}
state.toolSources =
  new URLSearchParams(location.search).get('desktop-preview') === 'empty'
    ? []
    : [
        {
          id: 'preview-zcode',
          kind: 'zcode',
          label: sampleName('Zcode'),
          file: 'D:/Demo/Zcode/db.sqlite',
          enabled: true,
          status: 'ready',
          lastSuccessAt: now,
        },
        {
          id: 'preview-harness',
          kind: 'harness',
          label: sampleName('Harness'),
          file: 'D:/Demo/Harness/usage.jsonl',
          enabled: true,
          status: 'ready',
          lastSuccessAt: now,
          harnessVersion: '0.1.7-rc.1',
        },
      ];
state.accounts = state.hasCredential
  ? PROVIDERS.map((p) => ({
      id: p.id,
      provider: p.id,
      region: p.regions[0].id,
      label: sampleName(p.name),
      status: 'connected',
    }))
  : [];
state.activeAccountId = state.hasCredential ? 'commandcode' : '';
state.provider = 'commandcode';
state.region = 'global';
function selectPreview(id) {
  const entry = state.accounts.find((a) => a.id === id);
  if (!entry) return;
  state.activeAccountId = id;
  state.provider = entry.provider;
  state.capabilities = PROVIDERS.find((p) => p.id === entry.provider)?.capabilities;
  state.region = entry.region;
  state.data = snapshots[id];
  state.analyticsRevision++;
}
// T23.2: ?desktop-preview=showcase is the sample behind the README screenshots: ten common accounts, one running low.
if (new URLSearchParams(location.search).get('desktop-preview') === 'showcase') {
  const names = {
    claude: ['Claude', 'Claude'],
    glm: ['GLM Coding Plan', 'GLM Coding Plan'],
    'kimi-code': ['Kimi Code', 'Kimi Code'],
    codex: ['ChatGPT · Codex', 'ChatGPT · Codex'],
    minimax: ['MiniMax', 'MiniMax'],
    openrouter: ['OpenRouter', 'OpenRouter'],
    volcengine: ['火山 Agent Plan', 'Volcengine Agent Plan'],
    deepseek: ['DeepSeek', 'DeepSeek'],
    kimi: ['Kimi 开放平台', 'Kimi Platform'],
    siliconflow: ['硅基流动', 'SiliconFlow'],
  };
  state.accounts = Object.entries(names).map(([id, [zh, en]]) => ({
    ...state.accounts.find((a) => a.id === id),
    label: previewIsEnglish ? en : zh,
  }));
  Object.assign(state.settings, {
    trayPinHint: false,
    ignoredFound: ['claude-code-logs', 'codex', 'gemini-cli'],
  });
  snapshots.claude.status = 'connected';
  Object.assign(snapshots.claude.parts.credits.windows[0], { remainingPercent: 12, usedPercent: 88 });
  selectPreview('claude');
}
const selectedProvider = new URLSearchParams(location.search).get('provider');
if (selectedProvider) selectPreview(selectedProvider);
if (selectedProvider && scenario === 'offline') {
  state.data.status = 'offline';
  state.data.errors = [{ endpoint: 'credits', status: 503, message: '平台暂时不可用，当前显示上次数据。' }];
}
// T14.3: ?provider-status=<none|minor|major|critical|maintenance|unknown> shows the status line (setting on).
{
  const indicator = new URLSearchParams(location.search).get('provider-status');
  if (indicator) {
    state.settings.providerStatus = true;
    const NAMES = { claude: 'Anthropic', codex: 'OpenAI', kimi: 'Moonshot', minimax: 'MiniMax' };
    const TEXT = {
      none: ['运行正常', 'green'],
      minor: ['部分服务降级', 'amber'],
      major: ['较大范围故障', 'red'],
      critical: ['严重故障', 'red'],
      maintenance: ['维护中', 'neutral'],
    };
    const [text, tone] = TEXT[indicator] || ['—', 'neutral'];
    state.providerStatusPreview = {
      name: NAMES[new URLSearchParams(location.search).get('provider')] || 'Anthropic',
      indicator: TEXT[indicator] ? indicator : null,
      checkedAt: TEXT[indicator] ? Date.now() - 180000 : null,
      failing: false,
      text,
      tone,
    };
  }
}
// T14.2: ?balance-threshold=<CNY amount> sets the CNY reminder amount (e.g. 100 with the sample DeepSeek balance).
if (new URLSearchParams(location.search).get('balance-threshold'))
  state.settings.balanceThresholdCNY = new URLSearchParams(location.search).get('balance-threshold');
// T13.5: ?status-command=1 shows the command-line snapshot setting as turned on.
if (new URLSearchParams(location.search).get('status-command')) {
  state.settings.statusExport = true;
  state.statusCommand = '~/Library/Application Support/TokenUsageAssistant/cli/tua-status';
}
// T13.1: ?provider=claude&claude-config=<none|installed|changed|unreadable|blocked> (default none).
if (selectedProvider === 'claude') {
  const status = new URLSearchParams(location.search).get('claude-config') || 'none';
  state.claudeConfig = { status, file: '~/.claude/settings.json', chained: status === 'installed' };
  // T19.2: ?claude-mod=installed shows the desktop quota-sync mod as installed (default: not installed).
  state.claudeDesktopMod = new URLSearchParams(location.search).get('claude-mod') === 'installed';
  state.connectionStatus ||= {
    quota: { status: 'synced', label: '额度已同步', message: '订阅额度独立展示，不与本机 Token 相加。' },
    details: {
      status: 'synced',
      label: '工具明细已同步',
      message: '仅覆盖本机已观察记录；计费账户关联需在设置中人工确认。',
    },
  };
}
// T8.5: ?provider=claude&desktop-preview=claude-port-changed shows the local connection status after the collector
// moved to another port (same texts as desktop/subscription-status.cjs; the preview does not run the collector).
if (
  selectedProvider === 'claude' &&
  new URLSearchParams(location.search).get('desktop-preview') === 'claude-port-changed'
)
  state.connectionStatus = {
    quota: { status: 'stale', label: '最近额度 · 等待更新', message: '当前是上次观察值，尚未确认实时额度。' },
    details: {
      status: 'waiting',
      label: '采集端口已更换 · 需重开会话',
      message:
        '原端口 49835 不可用，已改用 52001。套餐额度会自动恢复；工具明细需要关闭正在运行的 Claude Code，再用生成的 Start-Claude.command 重新打开。',
    },
  };
if (selectedProvider === 'deepseek' && scenario === 'unknown') state.data.parts.balance.balances[0].granted = null;
// T10.1: ?provider=kimi&scenario=arrears (negative cash: available equals the voucher) / scenario=exhausted.
if (selectedProvider === 'kimi' && ['arrears', 'exhausted', 'unknown'].includes(scenario))
  state.data.parts.balance = normalizeKimi(
    {
      code: 0,
      data:
        scenario === 'arrears'
          ? { available_balance: 12.5, voucher_balance: 12.5, cash_balance: -3.2 }
          : scenario === 'exhausted'
            ? { available_balance: 0, voucher_balance: 0, cash_balance: -1.08 }
            : { available_balance: 49.58894 },
    },
    'CNY',
  );
const balanceProvider = ['deepseek', 'kimi', 'kimi-admin', 'siliconflow', 'stepfun', 'zenmux-payg'].includes(
  selectedProvider,
);
// T10.2: ?provider=openrouter&scenario=unlimited — a key without a spend limit and without budgets.
if (selectedProvider === 'openrouter' && scenario === 'unlimited') {
  const body = fixtureBody('openrouter', now);
  state.data.parts.credits = normalizeOpenRouter({
    data: { ...body.data, limit: null, limit_remaining: null, limit_reset: null, budgets: [] },
  });
}
if (selectedProvider && !balanceProvider && scenario === 'unknown')
  state.data.parts.credits.windows.forEach((w) => {
    w.used = null;
    w.cap = null;
    w.remainingPercent = null;
    w.usedPercent = null;
    w.resetAt = null;
    w.resetState = 'unknown';
    w.unlimited = false;
  });
if (selectedProvider === 'deepseek' && scenario === 'exhausted')
  state.data.parts.balance = normalizeDeepSeek({
    is_available: false,
    balance_infos: [{ currency: 'CNY', total_balance: '0', granted_balance: '0', topped_up_balance: '0' }],
  });
if (selectedProvider && !balanceProvider && scenario === 'exhausted') {
  const w = state.data.parts.credits.windows[0];
  w.remainingPercent = 0;
  w.usedPercent = 100;
  w.exceeded = true;
}
const listeners = new Set(),
  ok = (value) => ({ ok: true, value: structuredClone(value) }),
  publish = () => {
    for (const cb of listeners) cb(structuredClone(snapshot()));
  };
// The state main.cjs would send, with the all-accounts list derived from the preview snapshots (T11.1).
function snapshot() {
  const active = previewSummaries().find((a) => a.active);
  return {
    ...state,
    data: { ...state.data, parts: currentParts(state.data.parts, state.data.updatedAt) },
    overview: accountOverview(previewSummaries(), state.settings),
    systemLanguage: navigator.language,
    // T14.3: like main.cjs, only while the setting is on.
    providerStatus: state.settings.providerStatus ? state.providerStatusPreview || null : null,
    // T12.1: like main.cjs, the current platform account's pace line (Command Code's comes with its analytics).
    pace:
      active && active.provider !== 'commandcode' && active.parts?.credits?.windows?.length
        ? paceLine(previewPrediction(active))
        : null,
  };
}
// T12.1: a sample forecast for a platform account: the tightest window runs out before its reset when under 40 %.
// T18.2: 18 minutes of samples speak for 216 minutes at most; a window resetting later says nothing ('horizon').
function previewPrediction(a) {
  const windows = (a.parts?.credits?.windows || []).filter((w) => w.resetAt > 0 && Number.isFinite(w.remainingPercent));
  if (!windows.length) return { available: false, reason: '需要至少 10 分钟连续且新鲜的账户采样', windows: [] };
  const tight = [...windows].sort((x, y) => x.remainingPercent - y.remainingPercent)[0];
  const minutes = 18,
    horizon = 12 * minutes;
  return {
    available: true,
    minutes,
    windows: windows.map((w) => {
      const base = { key: w.id, label: w.label, group: w.group };
      if (w === tight && w.remainingPercent < 40) return { ...base, status: 'before-reset', minutesToCap: 95 };
      return (w.resetAt - Date.now()) / 60000 <= horizon
        ? { ...base, status: 'after-reset', minutesToCap: null }
        : { ...base, status: 'insufficient', why: 'horizon' };
    }),
  };
}
const associationPreview = async () => ({ ok: false, error: '请在 Windows 应用中管理真实账户关联。' });
// Preview of a failed account-list load (?desktop-preview=credential-issue): re-read succeeds after a moment.
const credentialIssuePreview = new URLSearchParams(location.search).get('desktop-preview') === 'credential-issue';
if (credentialIssuePreview)
  state = {
    ...state,
    hasCredential: false,
    credentialIssue:
      '本机账户列表暂时读不出来，已有加密文件未被覆盖。常见原因是钥匙串还没有允许这个版本读取：点「重新读取」，在系统弹窗里选「始终允许」。',
    accounts: [],
    activeAccountId: '',
    data: { ...state.data, parts: {}, updatedAt: {}, errors: [], status: 'unconfigured', nextRefreshAt: null },
  };
// Preview of an available update (?desktop-preview=update-available, T5.2).
state.settings = { ...state.settings, updateCheck: true };
// T7.7 menu-bar settings (defaults) and ?desktop-preview=menubar-hidden for the "hidden by the system" notice.
state.settings = {
  ...state.settings,
  menubarForm: 'value',
  menubarUsage: true,
  menubarAlertColor: true,
  panelProtect: true,
};
state.menubar = { hidden: new URLSearchParams(location.search).get('desktop-preview') === 'menubar-hidden' };
// T20.2: ?menubar-front=claude previews the menu bar following the Claude desktop app in front.
if (new URLSearchParams(location.search).get('menubar-front') === 'claude')
  state.menubar = { ...state.menubar, accountLabel: sampleName('Claude · Claude Code'), source: 'Claude 桌面版' };
if (new URLSearchParams(location.search).get('desktop-preview') === 'update-available')
  state.update = { status: 'available', version: '1.8.0-beta.8', checkedAt: now };
// T22.3: ?desktop-preview=update-failing previews a check that does not get through.
if (new URLSearchParams(location.search).get('desktop-preview') === 'update-failing')
  state.update = { status: 'current', version: null, checkedAt: now - 3 * 86400000, failing: true };
// T12.8: the installed Windows build's download / install steps (?desktop-preview=update-install&install=<status>).
if (new URLSearchParams(location.search).get('desktop-preview') === 'update-install') {
  const status = new URLSearchParams(location.search).get('install') || 'idle';
  state.update = {
    status: 'available',
    version: '1.9.0',
    checkedAt: now,
    install: {
      status,
      version: status === 'idle' || status === 'failed' ? null : '1.9.0',
      percent: status === 'downloading' ? 42 : status === 'ready' ? 100 : null,
      error: status === 'failed' ? 'integrity' : null,
    },
  };
}
// T9.13 (D15) preview (?desktop-preview=contract-states): a Codex source missing an optional counter (partial) and a
// Claude source with incompatible events, next to the normal sources.
if (new URLSearchParams(location.search).get('desktop-preview') === 'contract-states')
  state.toolSources = [
    ...state.toolSources,
    {
      id: 'preview-codex',
      kind: 'codex',
      label: sampleName('Codex'),
      file: '/Users/demo/.codex',
      enabled: true,
      status: 'ready',
      lastSuccessAt: now,
      contract: 'partial',
      missing: ['缓存读取'],
      fields: [
        'cache_read_input_tokens',
        'cache_write_input_tokens',
        'input_tokens',
        'output_tokens',
        'reasoning_output_tokens',
        'total_tokens',
      ],
      fieldChange: { added: ['cache_read_input_tokens'], removed: ['cached_input_tokens'], at: now - 3600000 },
      message: '部分字段缺失：缓存读取，显示为「—」。Codex 本机用量快照，不等于请求次数',
      messageDetail:
        '按结构契约读取，任何版本只要核心字段齐全就照常统计。缺少终态的记录不参与成功率；历史继承与重复快照不累计。',
    },
    {
      id: 'preview-claude',
      kind: 'claude-code',
      label: sampleName('Claude Code'),
      file: '/Users/demo/Library/Application Support/TokenUsageAssistant/claude-collector/usage.jsonl',
      enabled: true,
      status: 'stale',
      lastSuccessAt: now - 3600000,
      message: '存在格式不兼容的事件，已排除，采集有缺口。只覆盖助手运行期间收到的用量事件',
      messageDetail: '需本机组件已启用。未报告的中间重试、离线及网页聊天不在覆盖范围内。',
    },
  ];
export const previewBridge = {
  retryCredentials: async () => {
    await new Promise((r) => setTimeout(r, 400));
    state = { ...state, credentialIssue: '' };
    publish();
    return { ok: true, value: state };
  },
  saveBillingGroup: associationPreview,
  removeBillingGroup: associationPreview,
  saveAccountLink: associationPreview,
  removeAccountLink: associationPreview,
  getState: async () => ok(snapshot()),
  selectAccount: async (id) => {
    selectPreview(id);
    publish();
    return ok(snapshot());
  },
  cancelAnalytics: async () => ok(true),
  updateToolSource: async (id, patch) => {
    const source = state.toolSources.find((s) => s.id === id);
    if (source) Object.assign(source, patch);
    state.analyticsRevision++;
    publish();
    return ok(source);
  },
  removeToolSource: async (id) => {
    state.toolSources = state.toolSources.filter((s) => s.id !== id);
    state.analyticsRevision++;
    publish();
    return ok(true);
  },
  addToolSource: async () => ({ ok: false, error: '请在 Windows 应用中选择用量文件。' }),
  // T12.6: sample discovery for the preview (nothing on this machine is looked at).
  discoverTools: async () =>
    ok([
      { kind: 'claude-code-logs', path: '~/.claude', added: false },
      { kind: 'codex', path: '~/.codex', added: false },
      { kind: 'gemini-cli', path: '~/.gemini', added: false },
    ]),
  chooseToolSource: async () => ({ ok: false, error: '请在 Windows 应用中更换文件位置。' }),
  syncToolSource: async (id) => {
    const source = state.toolSources.find((s) => s.id === id);
    if (source) source.lastSuccessAt = Date.now();
    publish();
    return ok(true);
  },
  analytics: async (query) =>
    ok(
      query.source === 'reconciliation' && coveragePreview
        ? coverageDemo(query)
        : query.source === 'tools'
          ? demoTools(query, state, demoPrices)
          : state.provider !== 'commandcode' && query.source === 'account'
            ? {
                status: 'unavailable',
                source: 'account',
                range: { id: query.range },
                ...(['deepseek', 'kimi'].includes(state.provider)
                  ? {
                      message: '此连接只有余额，没有 Token 或账单汇总',
                      messageDetail: '余额变化不是实际消费。请在总览查看余额，或切换到独立工具分析。',
                    }
                  : {
                      message: '此连接只有套餐额度，没有 Token 或账单汇总',
                      messageDetail: '请在总览查看额度，或切换到独立工具分析。',
                    }),
                summary: null,
              }
            : demoAnalytics(query, state),
    ),
  chooseLocalDatabase: async () => ({ ok: false, error: '请在 Windows 桌面应用中选择本机数据库。' }),
  saveModelPrice: async (value) => {
    demoPrices[value.key] = value.price;
    state.analyticsRevision++;
    publish();
    return ok(value.price);
  },
  onState: (cb) => {
    listeners.add(cb);
    return () => listeners.delete(cb);
  },
  ready: async () => ok(true),
  connect: async () => ({ ok: false, error: '请在 Windows 桌面应用中连接账户。' }),
  disconnect: async () => ({ ok: false, error: '浏览器仅预览界面。' }),
  setSettings: async (patch) => {
    state.settings = { ...state.settings, ...patch };
    publish();
    return ok(snapshot());
  },
  refresh: async () => {
    state.data.fetching = true;
    publish();
    await new Promise((r) => setTimeout(r, 600));
    state.data.fetching = false;
    state.data.updatedAt = ['deepseek', 'kimi'].includes(state.provider)
      ? { balance: Date.now() }
      : { credits: Date.now(), summary: Date.now() };
    state.data.nextRefreshAt = Date.now() + state.settings.refreshSeconds * 1000;
    publish();
    return ok(snapshot());
  },
  window: async () => ({ ok: false, error: '该功能在 Windows 桌面应用中可用。' }),
  openOfficial: async () => ({ ok: false, error: '网页预览不操作账户。' }),
  openStatusPage: async () => ({ ok: false, error: '网页预览不打开外部页面。' }),
  // T21.1: the preview neither opens pages nor reads the clipboard.
  openProviderLink: async () => ({ ok: false, error: '网页预览不打开外部页面。' }),
  pasteKey: async () => ({ ok: true, value: '  Bearer sk-preview-example-key\n' }),
  testNotification: async () => ({ ok: false, error: 'Windows 桌面应用可发送系统通知。' }),
  openUpdate: async () => ({ ok: false, error: '浏览器预览不打开外部页面。' }),
  claudeConfig: async () => ({ ok: false, error: '浏览器预览不修改 Claude Code 设置。' }),
  exportCsv: async () => ({ ok: false, error: '浏览器预览不保存文件。' }),
  showStatusCommand: async () => ({ ok: false, error: '浏览器预览不打开文件夹。' }),
  downloadUpdate: async () => ({ ok: false, error: '浏览器预览不下载安装包。' }),
  installUpdate: async () => ({ ok: false, error: '浏览器预览不安装更新。' }),
  previewDiagnostics: async () => ({
    ok: true,
    value: JSON.stringify(
      {
        schema: 1,
        generatedAt: new Date().toISOString(),
        app: { version: state.version, packaged: false, electron: '44.4.4', chrome: '—', node: '24.12.0' },
        system: { platform: 'darwin', arch: 'arm64', release: '15.6' },
        settings: state.settings,
        credentialIssue: false,
        accounts: state.accounts.map((a) => ({
          provider: a.provider,
          region: a.region,
          active: a.id === state.activeAccountId,
          status: a.status,
          lastSuccessAt: new Date().toISOString(),
          lastError: null,
        })),
        toolSources: [],
        log: {
          lines: 1,
          entries: [{ t: new Date().toISOString(), level: 'info', module: 'main', code: 'startup' }],
        },
      },
      null,
      2,
    ),
  }),
  saveDiagnostics: async () => ({ ok: true, value: true }),
};

// Account summaries in the shape desktop/main.cjs builds for the panel (also used by the T11 design mock).
export function previewSummaries() {
  return state.accounts.map((a) => ({
    id: a.id,
    label: a.label,
    provider: a.provider,
    active: a.id === state.activeAccountId,
    capabilities: PROVIDERS.find((p) => p.id === a.provider)?.capabilities || null,
    status: snapshots[a.provider]?.status,
    parts: currentParts(snapshots[a.provider]?.parts, snapshots[a.provider]?.updatedAt),
    updatedAt: snapshots[a.provider]?.updatedAt,
  }));
}
// Popover panel preview (T7.6, ?surface=panel; ?theme=dark for the dark theme). The view model comes from the
// same pure module as the desktop app (desktop/menubar-panel.cjs, generated), fed with the preview snapshots.
function previewPanel() {
  // T11.3: like main.cjs, Command Code carries the (sample) forecast for the pace line.
  // T12.1: the other platforms carry a sample forecast too.
  const summaries = previewSummaries().map((a) => ({
    ...a,
    prediction:
      a.provider === 'commandcode'
        ? demoAnalytics({ source: 'account', range: 'today' }, state).prediction
        : previewPrediction(a),
  }));
  const theme = new URLSearchParams(location.search).get('theme') === 'dark' ? 'dark' : 'light';
  return {
    ...panelState(summaries, state.settings),
    theme,
    language: state.settings.language,
    systemLanguage: navigator.language,
    officials: Object.fromEntries(summaries.map((a) => [a.id, true])),
    anchorX: 290,
    // ?platform=win32: the Windows panel sits against the taskbar without the arrow (T11.2).
    arrow: state.platform === 'win32' ? 0 : 8,
    openedAt: 1,
  };
}
export const previewPanelBridge = {
  ready: async () => ok(true),
  panelState: async () => ok(previewPanel()),
  panelResize: async () => ok(true),
  panelOfficial: async () => ({ ok: false, error: '浏览器预览不打开外部页面。' }),
  panelMain: async () => ok(true),
  onPanel: () => () => {},
};
