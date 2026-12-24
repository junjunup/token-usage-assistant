import { useState } from 'react';
import { ProviderStatusLine } from './ProviderStatus.jsx';
import { Disclosure } from './Disclosure.jsx';
import {
  ShieldCheck,
  Clock,
  Info,
  Key,
  Plug,
  SignOut,
  ArrowUpRight,
  ArrowRight,
  WarningCircle,
  Receipt,
  LockKey,
  GithubLogo,
  ClipboardText,
} from '@phosphor-icons/react';
import { Select } from './Select.jsx';
import { Live } from './Live.jsx';
import { PROVIDERS, providerInfo } from './generated/provider-catalog.js';
import { quotaStatus, resetDescription } from './generated/domain.js';
import { formatAmount } from './generated/balance-domain.js';
import './providers.css';
import { previewBridge } from './desktop-preview.js';
import { cleanKey, keyHint } from './generated/key-format.js';
import { t, locale } from './i18n.js';
const number = (v) => typeof v === 'number' && Number.isFinite(v);
const format = (v) => (number(v) ? v.toLocaleString(locale(), { maximumFractionDigits: 1 }) : '—');
// T10.2: USD windows keep every digit the server sent (at least two decimals), never rounded to one.
const money = (v) => (number(v) ? formatAmount(String(v)) : '—');
const toneFor = (w, threshold) =>
  w.exceeded ? 'red' : number(w.remainingPercent) && w.remainingPercent < threshold ? 'amber' : 'green';
// T6.1: how far each platform has been checked (registry `verification`), shown next to its name.
const VERIFICATION = {
  live: { text: '已实测', title: '用真实账户只读验证过' },
  contract: { text: '样例验证', title: '只用接口样例测试过，还没用真实账户试过' },
  experimental: { text: '实验', title: '实验性支持' },
};
export function verificationBadge(provider) {
  const v = providerInfo(provider)?.verification;
  const label = v && VERIFICATION[v.level];
  return label ? { text: t(label.text), title: t(label.title), tone: v.level } : null;
}
export function Bar({ value, label, tone = 'green', small = false }) {
  const length = small ? 20 : 32,
    clamped = number(value) ? Math.max(0, Math.min(100, value)) : null;
  return (
    <div
      className={'segments ' + tone + (small ? ' small' : '') + (clamped === null ? ' unknown' : '')}
      role="progressbar"
      aria-label={label}
      aria-valuenow={clamped ?? undefined}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuetext={clamped === null ? t('暂不可获取') : format(value) + '%'}
    >
      {Array.from({ length }, (_, i) => (
        <span key={i} className={clamped !== null && i < Math.round((clamped / 100) * length) ? 'filled' : ''} />
      ))}
    </div>
  );
}
function metric(w, used = false) {
  return w.applicable === false
    ? t('未包含')
    : w.unlimited
      ? t('不限')
      : format(used ? w.usedPercent : w.remainingPercent) +
        (number(used ? w.usedPercent : w.remainingPercent) ? '%' : '');
}
function reset(w, now) {
  return w.applicable === false ? t('当前套餐不含此额度') : t(resetDescription(w, now));
}
function usage(w) {
  if (w.applicable === false) return t('此模型未包含在当前套餐中');
  if (w.resetState === 'expired') return t('重置前的值不再代表当前额度');
  if (w.unlimited && w.unit === 'USD') return t('这把 Key 未设花费上限');
  if (w.unlimited) return t('平台明确返回不设此窗口限制');
  if (w.unit === 'USD' && number(w.remainingAmount) && number(w.cap))
    return t('剩余 ') + money(w.remainingAmount) + t(' / 上限 ') + money(w.cap) + ' USD';
  if (number(w.used) && number(w.cap)) return t('已用 ') + format(w.used) + ' / ' + format(w.cap) + ' ' + t(w.unit);
  return number(w.remainingPercent) ? t('平台提供百分比，未提供可核对的总量') : t('此窗口额度暂不可获取');
}
export function AccountSwitcher({ state, onSelect, onManage }) {
  const accounts = state.accounts || [];
  return (
    <div className="account-switcher">
      <div>
        <span className="micro-label">{t('CURRENT ACCOUNT / 当前账户')}</span>
        {accounts.length ? (
          <Select
            label={t('切换监测账户')}
            value={state.activeAccountId}
            disabled={state.connecting}
            onChange={onSelect}
            menuWidth={350}
            options={accounts.map((a) => ({
              value: a.id,
              label: a.label,
              badge: verificationBadge(a.provider),
              description:
                (providerInfo(a.provider)?.name || a.provider) +
                ' · ' +
                t(providerInfo(a.provider)?.regions.find((r) => r.id === a.region)?.name || a.region) +
                (a.status === 'auth-error' ? t(' · 需要重新连接') : a.status === 'offline' ? t(' · 连接中断') : ''),
            }))}
          />
        ) : (
          <strong>{t('尚未添加账户')}</strong>
        )}
      </div>
      <span className="account-monitor-note">
        {accounts.length ? t('已保存 ') + accounts.length + t(' 个账户 · 独立刷新与提醒') : t('选择平台后在本机连接')}
      </span>
      <button className="button" onClick={onManage}>
        {t('管理连接')}
        <ArrowUpRight size={14} />
      </button>
    </div>
  );
}
export function ProviderDashboard({ state, onSettings, pace = null, onClaudeConfig = null }) {
  const [used, setUsed] = useState(false),
    c = state.data.parts.credits,
    info = providerInfo(state.provider),
    account = state.accounts?.find((a) => a.id === state.activeAccountId);
  const [baseStatus, baseTone] = quotaStatus(state),
    windows = c?.windows || [],
    stale = state.data.status !== 'connected',
    // T10.2 (D16 ③, layout A): an OpenRouter key's limit and budgets, plus its reported spend — not a plan.
    keyLimits = state.provider === 'openrouter';
  // A key with no limit and no budgets is not "sufficient quota"; it has none set (T10.2 mock A).
  const unlimitedKey = keyLimits && baseTone === 'green' && windows.length > 0 && windows.every((w) => w.unlimited);
  const status = state.connectionStatus?.quota.label || (unlimitedKey ? t('未设上限') : baseStatus),
    tone = state.connectionStatus?.quota.status === 'waiting' ? 'neutral' : baseTone;
  return (
    <div className="provider-dashboard">
      <div className="account-line">
        <span>
          <span className={'status-dot ' + tone} />
          {account?.label || info?.name} · {keyLimits ? t('Key 用量与上限') : t('套餐额度')}
        </span>
        <ProviderStatusLine status={state.providerStatus} fallback={t(c?.planName || info?.name)} />
      </div>
      {pace}
      {/* T18.6: the account details offer the same connect / restore action as the account form. */}
      <LocalConnectionStatus state={state} onClaudeConfig={onClaudeConfig} />
      {(state.data.errors.length > 0 || state.credentialIssue) && (
        <div className="inline-warning" role="status">
          <WarningCircle size={17} />
          <span>
            {state.credentialIssue || state.data.errors[0].message}
            {windows.length ? t(' 当前显示上次成功数据。') : ''}
          </span>
          {state.data.status === 'auth-error' && (
            <button onClick={onSettings}>
              {t('重新连接')}
              <ArrowUpRight size={14} />
            </button>
          )}
        </div>
      )}
      <section className="panel provider-quota-panel">
        <div className="panel-heading">
          <div className="section-title green-text">
            <ShieldCheck size={16} />
            {keyLimits ? (
              <span>
                KEY LIMITS <span className="label-cn">{t('/ Key 上限与预算')}</span>
              </span>
            ) : (
              <span>
                PLAN QUOTAS <span className="label-cn">{t('/ 套餐额度')}</span>
              </span>
            )}
          </div>
          <span className={'status-tag ' + tone}>{t(status)}</span>
        </div>
        <div className="quota-subhead">
          <span>
            {stale && windows.length
              ? t('上次数据 · ')
              : keyLimits
                ? t('这把 Key 的上限 · 不是账户余额 · ')
                : t('各窗口分别计算 · ')}
            {keyLimits
              ? c?.budgets === null || c?.budgets === undefined
                ? t('预算未返回')
                : c.budgets
                  ? c.budgets + t(' 个预算')
                  : t('没有预算')
              : windows.length + t(' 个额度窗口')}
          </span>
          <div className="segmented-control" aria-label={t('额度显示方式')}>
            <button className={!used ? 'selected' : ''} aria-pressed={!used} onClick={() => setUsed(false)}>
              {t('剩余')}
            </button>
            <button className={used ? 'selected' : ''} aria-pressed={used} onClick={() => setUsed(true)}>
              {t('已用')}
            </button>
          </div>
        </div>
        <div className="provider-quota-grid">
          {windows.map((w) => (
            <section className="quota-row" key={w.id}>
              <div className="quota-top">
                <div>
                  <div className="micro-label provider-group">{t(w.group)}</div>
                  <h2>{t(w.label)}</h2>
                </div>
                <div className={'quota-number ' + toneFor(w, state.settings.threshold) + '-text'}>
                  <strong>{metric(w, used)}</strong>
                  <span className="remaining-label">
                    {w.applicable === false
                      ? t('套餐权益')
                      : w.unlimited
                        ? w.unit === 'USD'
                          ? t('上限')
                          : t('额度')
                        : used
                          ? t('已用')
                          : t('剩余')}
                  </span>
                </div>
              </div>
              <Bar
                value={used ? w.usedPercent : w.remainingPercent}
                label={t(w.group) + ' ' + t(w.label) + (used ? t('已用') : t('剩余'))}
                tone={toneFor(w, state.settings.threshold)}
              />
              <div className="quota-meta">
                <span>{usage(w)}</span>
                <span title={w.resetAt ? new Date(w.resetAt).toLocaleString(locale()) : undefined}>
                  <Clock size={13} />
                  <b className="mono">
                    <Live>{(now) => reset(w, now)}</Live>
                  </b>
                </span>
              </div>
              {w.boost !== 1 && (
                <p className="quota-boost">
                  {t('剩余百分比含平台加赠倍率 ×')}
                  {format(w.boost)}
                  {t('；已用比例按基础额度显示。')}
                </p>
              )}
            </section>
          ))}
        </div>
        {!windows.length && (
          <div className="provider-empty">
            <ShieldCheck size={28} />
            <p>
              {state.data.fetching
                ? t('正在读取套餐额度…')
                : state.connectionStatus?.quota.message || t('暂时没有可展示的额度，连接成功后在这里显示。')}
            </p>
          </div>
        )}
        <p className="analysis-note">
          {t('额度观察时间：')}
          {state.data.updatedAt.credits
            ? new Date(state.data.updatedAt.credits).toLocaleString(locale())
            : t('等待首条数据')}
          {state.data.status === 'stale' && state.data.updatedAt.credits ? t(' · 最近观察值，尚未确认当前额度') : ''}
        </p>
        <div className="quota-footer">
          <Info size={14} />
          <span>
            <Disclosure summary={t(c?.note || info?.note)} detail={c?.note ? t(c.noteDetail) : null} />
          </span>
        </div>
      </section>
      {keyLimits && c?.spend && <KeySpend spend={c.spend} />}
      <div className="provider-data-note">
        <Info size={16} />
        <p>
          {keyLimits ? (
            <Disclosure
              summary={t('只有这把 Key 的上限与花费，没有 Token 明细')}
              detail={t(
                '上限、预算与花费来自 OpenRouter 官方接口，只针对这把 Key；Token 明细不在此接口中。工具分析是独立来源，与这里不相加。',
              )}
            />
          ) : (
            <Disclosure
              summary={t('只有套餐额度，没有 Token 明细与费用')}
              detail={t('额度来自官方接口；Token 与实际费用不在此接口中。工具分析是独立来源。')}
            />
          )}
        </p>
      </div>
    </div>
  );
}
// T10.2 (layout A): the key's reported spend in USD per UTC period — OpenRouter's own numbers, not a bill.
const SPEND = [
  ['daily', '今日', 'UTC 当天'],
  ['weekly', '本周', 'UTC 周一起'],
  ['monthly', '本月', 'UTC 当月'],
  ['total', '累计', '这把 Key 创建以来'],
];
function KeySpend({ spend }) {
  return (
    <section className="panel key-spend-panel">
      <div className="panel-heading">
        <div className="section-title purple-text">
          <Receipt size={16} />
          <span>
            REPORTED SPEND <span className="label-cn">{t('/ 已报告花费')}</span>
          </span>
        </div>
        <span className="micro-label">{t('USD · 不是账单')}</span>
      </div>
      <div className="key-spend-grid">
        {SPEND.map(([key, label, note]) => (
          <section key={key} aria-label={t(label) + t('已报告花费')}>
            <div className="micro-label">{t(note)}</div>
            <h2>{t(label)}</h2>
            <strong className="mono">
              {formatAmount(spend[key])} <small>USD</small>
            </strong>
          </section>
        ))}
      </div>
      {spend.byok !== null && spend.byok !== '0' && (
        <p className="analysis-note">
          {t('另有自带 Key（BYOK）的用量累计')} {formatAmount(spend.byok)} {t('USD，不计入以上花费。')}
        </p>
      )}
    </section>
  );
}
export function ProviderWidget({ state }) {
  const c = state.data.parts.credits,
    windows = c?.windows || [],
    account = state.accounts?.find((a) => a.id === state.activeAccountId);
  const sorted = [...windows].sort(
    (a, b) =>
      Number(a.applicable === false) - Number(b.applicable === false) ||
      (a.remainingPercent ?? 101) - (b.remainingPercent ?? 101),
  );
  const shown = state.settings.widgetExpanded ? windows : sorted.slice(0, 2);
  return (
    <>
      <div className="provider-widget-account">
        <strong>{account?.label || providerInfo(state.provider)?.name}</strong>
        <small>
          {!windows.length && state.connectionStatus
            ? state.connectionStatus.quota.label
            : state.data.status === 'stale'
              ? t('最近观察值 · 等待新数据')
              : state.settings.widgetExpanded
                ? t('全部额度窗口')
                : t('优先显示剩余较低的窗口')}
        </small>
      </div>
      {shown.map((w) => (
        <section className="provider-widget-quota" key={w.id}>
          <div className="widget-row">
            <span>
              {t(w.label)}
              <span className="micro-label">{t(w.group)}</span>
            </span>
            <strong className="mono">{metric(w)}</strong>
          </div>
          <Bar
            value={w.remainingPercent}
            small
            label={t(w.group) + ' ' + t(w.label) + t('剩余')}
            tone={toneFor(w, state.settings.threshold)}
          />
          <div className="widget-reset">
            <Clock size={12} />
            <Live>{(now) => reset(w, now)}</Live>
          </div>
          {state.settings.widgetExpanded && <small className="widget-synced">{usage(w)}</small>}
        </section>
      ))}
      {!windows.length && <p className="provider-empty">{t('等待额度同步')}</p>}
      {!state.settings.widgetExpanded && windows.length > 2 && (
        <small className="widget-synced">
          {t('展开查看全部')} {windows.length} {t('个窗口')}
        </small>
      )}
    </>
  );
}
// T13.1 (D20 ②): whether the status-line helper is in Claude Code's own settings, and the one action for it.
const CLAUDE_CONFIG = {
  none: {
    label: '未接入 · 只采集启动脚本打开的会话',
    message: (f) =>
      t('经你确认后，把助手的状态栏组件写进 {v0}，之后在终端里打开的会话都会采集套餐额度；修改前先备份，可随时还原。', {
        v0: f,
      }),
    action: ['install', '接入所有会话'],
  },
  installed: {
    label: '已接入 Claude Code 设置',
    message: () => t('新打开的终端会话会自动采集套餐额度；逐请求的 Token 明细仍需用启动脚本打开。'),
    action: ['restore', '还原'],
    tone: 'green',
  },
  changed: {
    label: '状态栏已被改动 · 未接入',
    message: () => t('Claude Code 的状态栏已经不是助手的组件（可能被你或别的工具改过），助手没有再动它。'),
    action: ['install', '重新接入'],
    tone: 'amber',
  },
  unreadable: {
    label: '设置文件看不懂 · 未修改',
    message: (f) => t('{v0} 不是有效的 JSON 对象，助手不会修改它。', { v0: f }),
    tone: 'amber',
  },
  blocked: {
    label: '已有自定义状态栏 · 暂不接入',
    message: () => t('Windows 上暂不支持和你自己的状态栏并存；可以继续用启动脚本打开 Claude Code。'),
  },
};
// T19.2: the Claude desktop app runs no status line; its sessions hand their live quota over through the quota-sync
// mod (integrations/claude-desktop-mod). Installed or not is read from Claude's own plugin list (null: unknown).
const MOD_INSTALL = 'claude plugin install token-usage-quota-sync --marketplace junjunup/token-usage-assistant';
function ClaudeDesktopStatus({ installed }) {
  return (
    <div className="claude-config-status">
      <span className="micro-label">{t('Claude 桌面版会话')}</span>
      <strong>
        <span className={'status-dot ' + (installed ? 'green' : 'neutral')} />
        {t(
          installed
            ? '已安装额度同步模组'
            : installed === false
              ? '未安装额度同步模组'
              : '无法确认是否已安装额度同步模组',
        )}
      </strong>
      <p>
        {installed
          ? t('新打开的桌面版会话会把官方实时额度交给助手，额度每变 1 个点同步一次。')
          : t(
              '桌面版不运行状态栏命令。在终端运行一次下面的命令安装额度同步模组，之后新打开的桌面版会话会把官方实时额度交给助手：',
            )}
      </p>
      {!installed && <code className="mod-install">{MOD_INSTALL}</code>}
    </div>
  );
}
function ClaudeConfigStatus({ config, onChange }) {
  const view = CLAUDE_CONFIG[config.status];
  if (!view) return null;
  return (
    <div className="claude-config-status">
      <span className="micro-label">{t('所有 Claude Code 会话')}</span>
      <strong>
        <span className={'status-dot ' + (view.tone || 'neutral')} />
        {t(view.label)}
        {config.status === 'installed' && config.chained ? t(' · 原状态栏一起显示') : ''}
      </strong>
      <p>
        {view.message(config.file)}
        {view.action && onChange && (
          <button type="button" className="text-button" onClick={() => onChange(view.action[0])}>
            {t(view.action[1])}
          </button>
        )}
      </p>
    </div>
  );
}
export function LocalConnectionStatus({ state, onClaudeConfig = null }) {
  if (!state.connectionStatus) return null;
  return (
    <div className="local-connection-status" aria-label={t('本机连接状态')}>
      {[
        ['quota', t('套餐额度')],
        ['details', t('工具明细')],
      ].map(([key, title]) => {
        const item = state.connectionStatus[key];
        return (
          <div key={key}>
            <span className="micro-label">{title}</span>
            <strong>
              <span
                className={
                  'status-dot ' + (item.status === 'synced' ? 'green' : item.status === 'error' ? 'amber' : 'neutral')
                }
              />
              {/* T17.5 (D24 ②): the how and why behind ⓘ; a problem the user must act on stays visible (T6.3). */}
              {item.status === 'error' ? (
                t(item.label)
              ) : (
                <Disclosure summary={t(item.label)} detail={item.message ? t(item.message) : null} />
              )}
            </strong>
            {item.status === 'error' && <p>{t(item.message)}</p>}
          </div>
        );
      })}
      {state.provider === 'claude' && state.claudeConfig && (
        <ClaudeConfigStatus config={state.claudeConfig} onChange={onClaudeConfig} />
      )}
      {state.provider === 'claude' && <ClaudeDesktopStatus installed={state.claudeDesktopMod} />}
    </div>
  );
}
// T21.1 (D28 ①): what happens to the credential, stated from the platform registry: the addresses called (generated
// from the request code), local encryption, the open source, and how to make a key just for this. T21.2 (D28 ②): where
// the platform offers a read-only credential, how to make one.
const bridgeOf = () => window.tokenAssistant || previewBridge;
const KEY_GUIDES = {
  volcengine:
    '建议在火山引擎控制台 → 访问控制新建一个子用户，只授予系统策略 ArkReadOnlyAccess（方舟只读），再用这个子用户的 AccessKey 连接。这是社区实测的做法，未见官方文档说明。',
  'kimi-admin':
    '在 Kimi 开放平台 → 组织管理 → Admin API Keys 新建，权限只勾选 billing:read。需要先完成组织认证；Admin API 仍在测试阶段。',
};
export function KeyTrust({ info, region, platform, className = 'key-trust' }) {
  const access = info.access;
  if (!access) return null;
  const reads = access.reads[region] || [];
  const open = (kind) => bridgeOf().openProviderLink(info.id, region, kind);
  return (
    <ul className={className}>
      <li>
        <ShieldCheck size={15} />
        <span>
          {t(
            reads.length > 1
              ? '只调用这几个查询地址，不调用模型、不修改账户：'
              : '只调用这个查询地址，不调用模型、不修改账户：',
          )}
          {reads.map((r) => (
            <code key={r}>{r}</code>
          ))}
        </span>
      </li>
      <li>
        <LockKey size={15} />
        <span>
          {t('{v0}加密保存在这台电脑（{v1}），不写进日志。', {
            v0: info.credential === 'aksk' ? t('密钥') : 'Key ',
            v1: platform === 'darwin' ? t('macOS 钥匙串') : t('Windows 系统加密'),
          })}
        </span>
      </li>
      <li>
        <GithubLogo size={15} />
        <span>
          {t('读取代码开源：')}
          <button type="button" className="panel-link" onClick={() => open('source')}>
            {t('查看这个平台的代码')}
            <ArrowUpRight size={12} />
          </button>
        </span>
      </li>
      <li>
        <Key size={15} />
        <span>
          {KEY_GUIDES[info.id]
            ? t(KEY_GUIDES[info.id])
            : t('建议在平台上单独新建一把 Key（例如命名为「Token 用量助手」），不用时可以单独作废。')}
        </span>
      </li>
    </ul>
  );
}
// T21.3: the platform's own key page, as a visible button on the key field's label row (it was easy to miss as a
// link at the end of the explanation list). Only where the platform's official docs give the address.
function KeyPageButton({ info, region }) {
  if (!info.access?.keysUrl[region]) return null;
  return (
    <button
      type="button"
      className="button key-page"
      onClick={() => bridgeOf().openProviderLink(info.id, region, 'keys')}
    >
      <Key size={14} />
      {t('去 {v0} 创建 Key', { v0: t(info.name).split(' · ')[0] })}
      <ArrowUpRight size={13} />
    </button>
  );
}
export function ConnectionForm({
  state,
  preview,
  action,
  onConnected,
  onRemove,
  onClaudeConfig = null,
  wizard = null,
  fixedMode = null,
}) {
  // In the wizard (T11.4) every connection is a new one; updating or removing stays in settings.
  const active = wizard ? null : state.accounts?.find((a) => a.id === state.activeAccountId);
  // T17.3 (D24 ②): opened from the account list as "add" or "edit this account"; the list chooses, so the mode
  // selector is hidden and an edit starts from the account's own platform, region and name.
  const editing = fixedMode === 'update' && !!active;
  const [mode, setMode] = useState(editing ? 'update' : 'add'),
    [provider, setProvider] = useState(editing ? active.provider : wizard?.provider || 'glm'),
    [region, setRegion] = useState(editing ? active.region : wizard?.region || 'cn'),
    [label, setLabel] = useState(editing ? active.label : ''),
    [apiKey, setKey] = useState(''),
    [tidied, setTidied] = useState(false),
    [accessKeyId, setAk] = useState(''),
    [secretKey, setSk] = useState(''),
    [orgId, setOrg] = useState(editing ? active.orgId || '' : '');
  const [pending, setPending] = useState(false),
    [profiles, setProfiles] = useState(null),
    [profileId, setProfileId] = useState('');
  const info = providerInfo(provider),
    busy = state.connecting || pending;
  function clearProfiles() {
    setProfiles(null);
    setProfileId('');
  }
  function clear() {
    setKey('');
    setTidied(false);
    setAk('');
    setSk('');
  }
  function changeProvider(id) {
    setProvider(id);
    setRegion(providerInfo(id).regions[0].id);
    setOrg('');
    clear();
    clearProfiles();
  }
  function chooseMode(value) {
    setMode(value);
    clear();
    clearProfiles();
    if (value === 'update' && active) {
      setProvider(active.provider);
      setRegion(active.region);
      setLabel(active.label);
      setOrg(active.orgId || '');
    } else {
      setLabel('');
      setOrg('');
    }
  }
  const [formAccount, setFormAccount] = useState(state.activeAccountId);
  if (formAccount !== state.activeAccountId && !fixedMode) {
    setFormAccount(state.activeAccountId);
    setMode('add');
    setLabel('');
    setOrg('');
    clear();
    clearProfiles();
  }
  async function submit(e, manual = false) {
    e.preventDefault();
    if (busy) return;
    setPending(true);
    const input = {
      provider,
      region,
      label,
      apiKey,
      accessKeyId,
      secretKey,
      orgId,
      ...(mode === 'update' ? { accountId: state.activeAccountId } : {}),
      ...(provider === 'codex' ? { manual, ...(!manual && profileId ? { profileId } : {}) } : {}),
    };
    clear();
    try {
      const result = await action(input);
      if (result?.needsProfileSelection) {
        setProfiles(result);
        setProfileId('');
      } else if (result && !result.cancelled) {
        clearProfiles();
        onConnected();
      }
    } finally {
      setPending(false);
    }
  }
  // T21.1: a pasted key is tidied (spaces, quotes, "Bearer "); the platform's answer still decides.
  function paste(text) {
    const { key, changed } = cleanKey(text);
    setKey(key);
    setTidied(changed && !!key && key !== String(text ?? '').trim());
  }
  const hasSecret =
    info.credential === 'local'
      ? true
      : info.credential === 'aksk'
        ? !!accessKeyId.trim() && !!secretKey.trim()
        : !!apiKey.trim();
  const disabled =
    !hasSecret || busy || preview || !!state.credentialIssue || (provider === 'codex' && !!profiles && !profileId);
  const submitLabel = busy
    ? t('正在验证连接')
    : provider === 'claude'
      ? t('连接并生成采集配置')
      : provider === 'codex'
        ? profiles
          ? t('连接所选配置')
          : t('连接本机 Codex')
        : wizard
          ? t('连接并继续')
          : mode === 'update'
            ? t('验证并更新连接')
            : t('验证并添加账户');
  const fields = (
    <>
      <label htmlFor="account-label">
        {t('账户备注')} <span>{t('可选，方便区分多个连接')}</span>
      </label>
      <input
        id="account-label"
        value={label}
        onChange={(e) => setLabel(e.target.value)}
        maxLength={60}
        placeholder={info.name}
        disabled={busy}
      />
      {info.credential === 'local' ? (
        <div className="analysis-callout">
          <Info size={17} />
          <span>
            {provider === 'codex' ? (
              <Disclosure
                summary={t('自动识别本机的 Codex 配置')}
                detail={t(
                  '通过官方客户端读取当前登录订阅。有多个配置时可选择，也可手动指定目录。套餐额度与工具明细分别显示状态。',
                )}
              />
            ) : (
              <Disclosure
                summary={
                  t('连接后用生成的 ') +
                  (state.platform === 'darwin' ? 'Start-Claude.command' : 'Start-Claude.ps1') +
                  t(' 启动 Claude Code')
                }
                detail={t(
                  '在项目目录运行。连接时生成本地启动配置和数据源；助手运行时采集，原 Claude 配置文件保留。需要 Claude Code 2.1.251 或更高版本。',
                )}
              />
            )}
          </span>
        </div>
      ) : info.credential === 'aksk' ? (
        <>
          <label htmlFor="access-key-id">Access Key ID</label>
          <input
            id="access-key-id"
            type="password"
            value={accessKeyId}
            onChange={(e) => setAk(e.target.value)}
            disabled={busy || preview}
            autoComplete="off"
            spellCheck={false}
            required
            minLength={8}
            maxLength={4096}
          />
          <label htmlFor="secret-access-key">Secret Access Key</label>
          <input
            id="secret-access-key"
            type="password"
            value={secretKey}
            onChange={(e) => setSk(e.target.value)}
            disabled={busy || preview}
            autoComplete="off"
            spellCheck={false}
            required
            minLength={8}
            maxLength={4096}
          />
        </>
      ) : (
        <>
          <div className="key-label">
            <label htmlFor="api-key">{info.name} API Key</label>
            <KeyPageButton info={info} region={region} />
          </div>
          <div className="key-input">
            <input
              id="api-key"
              type="password"
              value={apiKey}
              onChange={(e) => {
                setKey(e.target.value);
                setTidied(false);
              }}
              onPaste={(e) => {
                e.preventDefault();
                paste(e.clipboardData.getData('text'));
              }}
              disabled={busy || preview}
              autoComplete="off"
              spellCheck={false}
              required
              minLength={8}
              maxLength={4096}
              placeholder={
                info.capabilities.balance && !info.capabilities.quota
                  ? t('在本机粘贴官方 API Key')
                  : t('在本机粘贴套餐密钥')
              }
            />
            <button
              type="button"
              className="button"
              disabled={busy || preview}
              onClick={async () => {
                const result = await bridgeOf().pasteKey();
                if (result?.ok) paste(result.value);
              }}
            >
              <ClipboardText size={14} />
              {t('粘贴')}
            </button>
          </div>
          {(tidied || keyHint(provider, apiKey)) && (
            <p className="key-hint" role="status">
              {tidied && <span>{t('已去掉多余的空格、引号或 Bearer 前缀。')}</span>}
              {keyHint(provider, apiKey) && <span className="warn">{t(keyHint(provider, apiKey))}</span>}
            </p>
          )}
        </>
      )}
      {provider === 'commandcode' && (
        <>
          <label htmlFor="org-id">
            {t('组织 ID')} <span>{t('可选')}</span>
          </label>
          <input
            id="org-id"
            value={orgId}
            onChange={(e) => setOrg(e.target.value)}
            maxLength={128}
            disabled={busy || preview}
          />
        </>
      )}
      {provider === 'codex' && profiles && (
        <div className="codex-profile-choice">
          <p role="status">{profiles.message}</p>
          <Select
            label={t('选择 Codex 配置')}
            value={profileId}
            onChange={setProfileId}
            disabled={busy}
            menuWidth={520}
            options={profiles.profiles.map((p) => ({ value: p.id, label: p.label, description: p.home }))}
          />
          <small>{t('确认所选位置后读取登录状态；配置位置不代表已登录账户。')}</small>
        </div>
      )}
    </>
  );
  const manualButton = provider === 'codex' && (
    <button
      className="button"
      type="button"
      disabled={busy || preview || !!state.credentialIssue}
      onClick={(e) => submit(e, true)}
    >
      {t('手动选择目录')}
    </button>
  );
  // T11.4: step 2 of the first-run wizard: the platform and region were picked in step 1.
  if (wizard)
    return (
      <form className="wz-key" onSubmit={submit}>
        <div className="wz-picked">
          <b>{t(info.name)}</b>
          <span>{t(info.regions.find((r) => r.id === region)?.name)}</span>
          <button type="button" className="panel-link" disabled={busy} onClick={wizard.onBack}>
            {t('换一个')}
          </button>
        </div>
        <p className="provider-form-note">{t(info.note)}</p>
        {fields}
        {info.access ? (
          <KeyTrust info={info} region={region} platform={state.platform} className="wz-promise key-trust" />
        ) : (
          <ul className="wz-promise">
            <li>
              <ShieldCheck size={15} />
              {provider === 'codex'
                ? t('不需要填写 Key：通过本机官方 Codex 客户端读取订阅额度，助手不保存它的登录凭据。')
                : provider === 'claude'
                  ? t('不需要填写 Key：由 Claude Code 把额度和用量报告给本机组件，助手不读取 Claude 的登录凭据。')
                  : t('{v0}只加密保存在这台电脑（{v1}），只发给 {v2} 自己的接口，不写进日志。', {
                      v0: info.credential === 'aksk' ? t('密钥') : 'Key ',
                      v1: state.platform === 'darwin' ? t('macOS 钥匙串') : t('Windows 系统加密'),
                      v2: info.name,
                    })}
            </li>
            <li>
              <ShieldCheck size={15} />
              {t('只做官方只读查询：不调用模型、不消耗额度、不修改账户。')}
            </li>
          </ul>
        )}
        {state.credentialIssue && <p className="form-error">{state.credentialIssue}</p>}
        <div className="wz-actions">
          <span>{manualButton}</span>
          <button className="button primary" type="submit" disabled={disabled}>
            {submitLabel}
            {!busy && <ArrowRight size={15} />}
          </button>
        </div>
      </form>
    );
  return (
    <section className="panel connection-panel">
      <div className="section-title">
        <Key size={16} />
        ACCOUNT CONNECTION
      </div>
      {fixedMode === 'add' ? (
        <div className="connection-status">
          <span className="status-dot neutral" />
          {t('添加官方套餐或按量账户')}
        </div>
      ) : (
        <>
          <div className="connection-status">
            <span className={'status-dot ' + (state.hasCredential ? 'green' : 'neutral')} />
            {active ? (editing ? t('编辑 · ') : t('当前连接 · ')) + active.label : t('添加官方套餐或按量账户')}
          </div>
          <LocalConnectionStatus state={state} onClaudeConfig={onClaudeConfig} />
        </>
      )}
      <form onSubmit={submit}>
        <div className="connection-selectors">
          {active && !fixedMode && (
            <label>
              {t('连接操作')}
              <Select
                label={t('连接操作')}
                value={mode}
                onChange={chooseMode}
                disabled={busy}
                options={[
                  { value: 'add', label: t('添加新连接') },
                  { value: 'update', label: t('更新当前连接') },
                ]}
              />
            </label>
          )}
          <label>
            {t('平台')}
            <Select
              label={t('选择平台')}
              value={provider}
              onChange={changeProvider}
              disabled={busy || mode === 'update'}
              options={PROVIDERS.map((p) => ({ value: p.id, label: t(p.name), badge: verificationBadge(p.id) }))}
            />
          </label>
          <label>
            {t('地区')}
            <Select
              label={t('选择地区')}
              value={region}
              onChange={(v) => {
                setRegion(v);
                clear();
              }}
              disabled={busy || mode === 'update'}
              options={info.regions.map((r) => ({ value: r.id, label: t(r.name) }))}
            />
          </label>
        </div>
        <p className="provider-form-note">{t(info.note)}</p>
        {info.verification && (
          <p className="provider-verification">
            <em className={'ui-select-badge ' + info.verification.level}>{verificationBadge(provider)?.text}</em>
            {t(info.verification.note)}
            {t('（')}
            {info.verification.date}
            {t('）')}
          </p>
        )}
        {fields}
        <KeyTrust info={info} region={region} platform={state.platform} />
        <div className="connect-actions">
          <button className="button primary" type="submit" disabled={disabled}>
            <Plug size={15} />
            {submitLabel}
          </button>
          {manualButton}
          {active && !fixedMode && (
            <button className="text-button disconnect" type="button" disabled={busy} onClick={onRemove}>
              <SignOut size={14} />
              {t('移除当前连接')}
            </button>
          )}
        </div>
      </form>
      {state.credentialIssue && <p className="form-error">{state.credentialIssue}</p>}
    </section>
  );
}
