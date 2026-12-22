const {
  app,
  BrowserWindow,
  Tray,
  Menu,
  ipcMain,
  protocol,
  net,
  safeStorage,
  Notification,
  shell,
  clipboard,
  screen,
  powerMonitor,
  nativeImage,
  dialog,
  systemPreferences,
} = require('electron');
// T18.3: Claude Code status lines and launchers written before RunAsNode was switched off start this binary with their
// script's path (ELECTRON_RUN_AS_NODE no longer applies). Such a start exits at once: it must not open the app or
// bring it to the front on every status-line refresh. The next normal start rewrites both (claude-config.cjs refresh,
// ClaudeCollector.generateLauncher).
const legacyHelper = require('./platform.cjs').legacyHelperArg(process.argv);
if (legacyHelper) {
  if (legacyHelper.endsWith('Launch-Claude.cjs'))
    process.stderr.write('Token 用量助手已更新：请先打开一次助手，再重新运行 Start-Claude.command。\n');
  process.exit(0);
}
const path = require('node:path');
const fs = require('node:fs');
const { execFile } = require('node:child_process');
const { LocalStore } = require('./store.cjs');
const { patchSettings, percentText, unsubscribed, currentParts } = require('./domain.cjs');
const { ApiError } = require('./api.cjs');
const { AnalyticsService } = require('./analytics-service.cjs');
const { ToolSources } = require('./tool-sources.cjs');
const { Associations } = require('./associations.cjs');
const { AccountManager } = require('./accounts.cjs');
const { createClient } = require('./providers.cjs');
const { resizedWidgetBounds } = require('./widget-bounds.cjs');
const { connectCodex } = require('./codex-connect.cjs');
const { providerDefinition } = require('./providers/index.cjs');
const { toolKind, pickerPath, TOOL_KINDS } = require('./tool-kinds/index.cjs');
const { toolRecordsCsv } = require('./csv-export.cjs');
const { StatusExport } = require('./status-export.cjs');
const { discoverTools } = require('./tool-discovery.cjs');
const { UpdateChecker, PAGE_PREFIX } = require('./update-check.cjs');
const { ProviderStatus, describe: describeStatus } = require('./provider-status.cjs');
const { tm, setMainLanguage, isEnglish } = require('./i18n-main.cjs');
const { AutoInstaller, canInstall } = require('./auto-update.cjs');
const { formatAmount } = require('./balance-domain.cjs');
const { connectionStatus } = require('./subscription-status.cjs');
const { ClaudeConfig, settingsFile, readSettings, quotaModInstalled } = require('./claude-config.cjs');
const {
  windowChrome,
  loginOptions,
  readLogin,
  launcherName,
  sameFile,
  macDataName,
  macSmokeName,
} = require('./platform.cjs');
const { windowIcon, taskbarDetails } = require('./branding.cjs');
const { log } = require('./logger.cjs');
const { buildDiagnostics } = require('./diagnostics.cjs');
const { MenubarIcon } = require('./menubar-icon.cjs');
const { MenubarPopover } = require('./menubar-popover.cjs');
const { panelState, paceLine } = require('./menubar-panel.cjs');
const { ForegroundFollower, parseActivation, parseLsappinfo } = require('./foreground-app.cjs');
const { providerInfo } = require('./provider-catalog.cjs');
const { accountOverview, trayTooltip, claudeStatusLine } = require('./account-overview.cjs');
const { reportVisibility } = require('./window-visibility.cjs');
const { forecast } = require('./analytics-core.cjs');
// T7.6: the popover panel may only use these channels (least privilege); everything else is refused.
const PANEL_CHANNELS = new Set([
  'assistant:panel-state',
  'assistant:panel-resize',
  'assistant:panel-official',
  'assistant:panel-main',
  'assistant:renderer-ready',
]);
const isMac = process.platform === 'darwin';
const APP_ORIGIN = 'companion://app';
const APP_ID = 'local.commandcode.tokenusageassistant';
const smoke = process.argv.includes('--smoke-test');
const smokeDirArg = process.argv.find((a) => a.startsWith('--test-directory='));
// Everything that only runs in smoke mode lives in desktop/smoke/ (T5.4).
const smokeMode = smoke ? require('./smoke/index.cjs') : null;
// Island POC (T7.1): development only, never in a package (the directory is excluded by electron-builder.yml).
const islandPoc = !app.isPackaged && process.env.TUA_ISLAND_POC === '1' && isMac;
// Menu-bar POC (T7.3): development only, excluded from packages like the island POC.
const menubarPoc = !app.isPackaged && process.env.TUA_MENUBAR_POC === '1' && isMac;
if (isMac) {
  // Packaged: ~/Library/Application Support/TokenUsageAssistant (unchanged). Development: TokenUsageAssistant-Dev.
  const macName = macDataName(app.isPackaged);
  // Smoke runs get their own name; since 2026-10-25 they also use Chromium's mock keychain, so a packaged smoke never
  // reads or writes any real Keychain item and never shows a Keychain prompt (each new ad-hoc build used to ask).
  app.setName(smoke ? macSmokeName : macName);
  if (smoke) app.commandLine.appendSwitch('use-mock-keychain');
  app.setPath('userData', path.join(app.getPath('appData'), macName));
}
if (smoke || islandPoc || menubarPoc) {
  if (!smokeDirArg)
    throw new Error(smoke ? 'Smoke test requires an isolated directory' : 'POC requires an isolated directory');
  const testDir = path.resolve(smokeDirArg.slice('--test-directory='.length));
  app.setPath('userData', fs.existsSync(testDir) ? fs.realpathSync(testDir) : testDir);
}
log.configure({ dir: path.join(app.getPath('userData'), 'logs') });
log.info('main', 'start', { version: app.getVersion(), stage: smoke ? 'smoke' : app.isPackaged ? 'packaged' : 'dev' });
protocol.registerSchemesAsPrivileged([
  { scheme: 'companion', privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true } },
]);
if (process.platform === 'win32') app.setAppUserModelId(APP_ID);
let mainWindow,
  widgetWindow,
  tray,
  trayMenu,
  menubar,
  menubarPanel,
  store,
  settings,
  bounds = {},
  monitor,
  quitting = false,
  saveTimer,
  history,
  analytics;
let accounts,
  toolSources,
  associations,
  claudeCollector,
  smokeRun,
  updates,
  installer,
  statusExport,
  providerStatus,
  diagnosticsText = '',
  connectionBusy = false,
  lockCheck = null;
const notifications = new Set(),
  readySurfaces = new Set();
// T8.3: resume paused monitors when the screen is in fact not locked (unlock-screen may never arrive).
function resumeIfUnlocked() {
  const resumed = accounts?.resumeIfUnlocked(() => powerMonitor.getSystemIdleState(1) === 'locked') || null;
  if (resumed || !accounts?.paused) clearInterval(lockCheck);
  return resumed;
}
function syncActive() {
  if (!accounts) return;
  const active = accounts.active;
  if (monitor !== active.monitor) {
    monitor = active.monitor;
    history = active.history;
    if (analytics) {
      analytics.monitor = monitor;
      analytics.history = history;
      analytics.client = active.client;
      analytics.resetAccount();
    }
  }
}
// T22.1: the current account as it stands now: a quota window past its reset time has no current value.
function currentData() {
  const data = monitor?.snapshot();
  return data && { ...data, parts: currentParts(data.parts, data.updatedAt) };
}
function state() {
  const sources = toolSources?.list() || [],
    data = currentData();
  return {
    version: app.getVersion(),
    analyticsRevision: (analytics?.revision || 0) + (toolSources?.revision || 0) + (associations?.revision || 0),
    associations: associations?.publicState() || { groups: [], rules: [], issue: '' },
    toolSources: sources,
    toolSourceIssue: toolSources?.issue || claudeCollector?.issue || '',
    settings,
    hasCredential: !!monitor?.key,
    ...accounts?.publicState(),
    connecting: connectionBusy || !!accounts?.connecting,
    connectionStatus: connectionStatus(
      accounts?.active?.entry,
      data,
      sources,
      claudeCollector?.issue,
      claudeCollector?.portChange,
    ),
    // T13.5: the command that prints the quota snapshot, while that setting is on.
    statusCommand: settings.statusExport && statusExport ? statusExport.command : null,
    // T14.4: the system's preferred language, for the interface language setting "system".
    systemLanguage: systemLanguage(),
    // T14.3: the active platform's official status page, while that setting is on and the platform has one.
    providerStatus: activeProviderStatus(),
    // T13.1: whether the status-line helper is in Claude Code's own settings (only once the collector exists).
    claudeConfig: claudeConfigStatus(),
    // T19.2: whether the Claude desktop quota-sync mod is installed (read only while a Claude account is active).
    claudeDesktopMod:
      accounts?.active?.entry.provider === 'claude' && !smoke
        ? quotaModInstalled(settingsFile(process.env, app.getPath('home')))
        : null,
    data,
    platform: process.platform,
    loginItem: readLogin(app),
    packaged: app.isPackaged,
    // T5.2: the newest public version when it is newer than this one (the page address stays in main).
    update: {
      status: updates?.state.status || 'idle',
      version: updates?.state.latest?.version || null,
      checkedAt: updates?.state.checkedAt || null,
      failing: !!updates?.state.failing,
      // T12.8: only the installed Windows build can download and install the update itself (after two clicks).
      install: installer?.supported ? installer.state : null,
    },
    // The active account's real refresh interval (Codex never polls faster than every 120 s).
    refreshInterval: accounts?.active?.monitor.intervalSeconds,
    // T7.7: whether the system hid the menu-bar icon next to the notch (true / false / null when unknown).
    // T20.2: the account the icon shows and, when following the front app, which app chose it (T20.3).
    menubar: menubar
      ? {
          hidden: menubar.hidden,
          accountLabel: menubar.status?.accountLabel || null,
          source: settings.menubarAccount === 'foreground' ? follower?.focus?.source || null : null,
        }
      : null,
    // T11.1: every account, most urgent first (the menu-bar rule), for the overview grid and the widget.
    overview: accountOverview(accounts?.summaries() || [], settings),
    pace: activePace(),
  };
}
// T12.7 (D19 ④): Claude Code's status line asks for this on each repaint; '' while the setting is off.
function claudeStatusText(windows) {
  return settings.claudeStatusQuota && accounts
    ? claudeStatusLine(accountOverview(accounts.summaries(), settings), windows, tm)
    : '';
}
// T12.1: the current account's pace line for the platform dashboards (Command Code's comes with its analytics, and
// balance-only accounts have none).
function activePace() {
  const runtime = accounts?.runtimes.get(accounts.activeId);
  if (!runtime || runtime.entry.provider === 'commandcode' || !runtime.monitor.state.parts.credits?.windows?.length)
    return null;
  return paceLine(forecast(runtime.history.records, Date.now(), runtime.monitor.intervalSeconds));
}
function broadcast() {
  syncActive();
  fitWidget();
  const s = state();
  for (const w of [mainWindow, widgetWindow]) if (w && !w.isDestroyed()) w.webContents.send('assistant:state', s);
  updateTray();
  menubarPanel?.send();
  syncStatusExport();
  syncProviderStatus();
}
// T14.3 (D21 ③): status pages are asked only while the setting is on (never in smoke mode), for connected platforms.
function syncProviderStatus() {
  if (!providerStatus || !settings || !accounts) return;
  providerStatus.setProviders(accounts.entries.map((e) => e.provider));
  if (settings.providerStatus && !smoke) providerStatus.start();
  else if (providerStatus.running) providerStatus.stop();
}
// T14.4: the macOS application menu, rebuilt when the interface language changes.
function buildAppMenu() {
  if (!isMac) return;
  Menu.setApplicationMenu(
    Menu.buildFromTemplate([
      {
        label: tm('Token 用量助手'),
        submenu: [
          { role: 'about', label: tm('关于 Token 用量助手') },
          { type: 'separator' },
          { role: 'hide', label: tm('隐藏助手') },
          { role: 'hideOthers', label: tm('隐藏其他应用') },
          { role: 'unhide', label: tm('显示全部') },
          { type: 'separator' },
          { role: 'quit', label: tm('退出助手') },
        ],
      },
      {
        label: tm('编辑'),
        submenu: [
          { role: 'undo' },
          { role: 'redo' },
          { type: 'separator' },
          { role: 'cut' },
          { role: 'copy' },
          { role: 'paste' },
          { role: 'selectAll' },
        ],
      },
      {
        label: tm('窗口'),
        submenu: [
          { label: tm('打开用量总览'), accelerator: 'CommandOrControl+1', click: showMain },
          { role: 'minimize' },
          { role: 'close' },
        ],
      },
    ]),
  );
}
function systemLanguage() {
  // The native smoke checks Chinese text; CI runners use an English system, so smoke always runs in Chinese.
  if (smoke) return 'zh-CN';
  try {
    return app.getPreferredSystemLanguages?.()[0] || app.getLocale() || null;
  } catch {
    return null;
  }
}
function activeProviderStatus() {
  const page = providerStatus?.state(accounts?.active?.entry.provider);
  return page ? { ...page, ...describeStatus(page.indicator) } : null;
}
// T13.5 (D20 ③): the command-line snapshot follows the accounts while the setting is on; off removes its files.
function syncStatusExport() {
  if (!statusExport || !settings || !accounts) return;
  try {
    if (settings.statusExport) statusExport.update(accounts.summaries(), settings);
    else if (statusExport.lastAt || fs.existsSync(statusExport.command)) statusExport.remove();
  } catch (e) {
    log.warn('status-export', 'write-failed', { errno: e?.code });
  }
}
function savePreferences() {
  store.saveSettings(settings, bounds);
}
function rememberWindow(key, win) {
  win.on('move', save);
  win.on('resize', save);
  function save() {
    if (win.isDestroyed() || win.isMaximized() || win.isMinimized()) return;
    bounds[key] = win.getBounds();
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      try {
        savePreferences();
      } catch (e) {
        log.warn('main', 'save-bounds-failed', { errno: e?.code });
      }
    }, 350);
  }
}
// T11.1: with two or more accounts the collapsed widget shows only the tightest account, so it is shorter.
const WIDGET_GLANCE = 238;
function widgetHeight() {
  if (settings?.widgetExpanded) return 552;
  return (accounts?.entries.length || 0) >= 2 ? WIDGET_GLANCE : 366;
}
// Resize the widget when its height changes (expanded, or the number of accounts), keeping its bottom edge (1.4.1).
let widgetFit = null;
function fitWidget() {
  if (!widgetWindow || widgetWindow.isDestroyed()) return;
  const height = widgetHeight();
  if (height === widgetFit) return;
  widgetFit = height;
  const b = widgetWindow.getBounds();
  widgetWindow.setBounds(resizedWidgetBounds(b, screen.getDisplayMatching(b).workArea, height));
}
function savedWidgetBounds(saved) {
  const area = screen.getDisplayMatching(saved).workArea,
    height = widgetHeight();
  // Keep the saved bottom edge (1.4.1): the height can differ from the saved one (T11.1, several accounts).
  return {
    x: Math.max(area.x, Math.min(Math.round(saved.x), area.x + area.width - 324)),
    y: Math.max(area.y, Math.min(Math.round(saved.y + saved.height - height), area.y + area.height - height)),
    width: 324,
    height,
  };
}
function placedBounds(kind) {
  const work = screen.getPrimaryDisplay().workArea;
  const saved = bounds[kind];
  if (
    saved &&
    ['x', 'y', 'width', 'height'].every((k) => Number.isFinite(saved[k])) &&
    screen
      .getAllDisplays()
      .some(
        (d) =>
          saved.x >= d.workArea.x &&
          saved.y >= d.workArea.y &&
          saved.x + 120 <= d.workArea.x + d.workArea.width &&
          saved.y + 120 <= d.workArea.y + d.workArea.height,
      )
  )
    return kind === 'widget'
      ? savedWidgetBounds(saved)
      : {
          x: Math.round(saved.x),
          y: Math.round(saved.y),
          width: Math.max(780, Math.min(saved.width, work.width)),
          height: Math.max(640, Math.min(saved.height, work.height)),
        };
  return kind === 'widget'
    ? {
        x: work.x + work.width - 348,
        y: work.y + work.height - widgetHeight() - 24,
        width: 324,
        height: widgetHeight(),
      }
    : { width: Math.min(1260, work.width - 48), height: Math.min(960, work.height - 48) };
}
function secureWindow(kind) {
  const win = new BrowserWindow({
    ...placedBounds(kind),
    show: false,
    ...windowChrome(kind),
    minWidth: kind === 'main' ? 780 : 324,
    minHeight: kind === 'main' ? 640 : WIDGET_GLANCE,
    resizable: kind === 'main',
    maximizable: kind === 'main',
    skipTaskbar: kind === 'widget',
    alwaysOnTop: kind === 'widget',
    movable: kind !== 'widget' || !settings.pinned,
    title: kind === 'main' ? tm('Token 用量助手') : tm('用量悬浮窗'),
    backgroundColor: settings.theme === 'dark' ? '#141416' : '#ffffff',
    icon: windowIcon(__dirname),
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true,
      webSecurity: true,
      spellcheck: false,
      devTools: !app.isPackaged,
    },
  });
  if (process.platform === 'win32' && kind === 'main') win.setAppDetails(taskbarDetails(app, APP_ID));
  if (!isMac) win.setMenuBarVisibility(false);
  if (isMac && kind === 'widget') {
    win.setAlwaysOnTop(true, 'floating');
    win.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });
  }
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  win.webContents.on('will-navigate', (e, url) => {
    if (url !== `${APP_ORIGIN}/index.html?surface=${kind}`) e.preventDefault();
  });
  win.webContents.on('will-attach-webview', (e) => e.preventDefault());
  win.webContents.session.setPermissionRequestHandler((_wc, _permission, callback) => callback(false));
  win.webContents.session.setPermissionCheckHandler(() => false);
  win.on('close', (e) => {
    if (quitting || !tray) return;
    e.preventDefault();
    if (kind === 'main') win.hide();
    else {
      settings.floating = false;
      savePreferences();
      syncWidget();
      broadcast();
    }
  });
  rememberWindow(kind, win);
  reportVisibility(win);
  win.loadURL(`${APP_ORIGIN}/index.html?surface=${kind}`);
  win.once('ready-to-show', () => {
    if (smoke) return;
    if (
      kind === 'main' &&
      (!tray || (!process.argv.includes('--hidden') && !(isMac && readLogin(app).wasOpenedAtLogin)))
    )
      win.show();
    if (kind === 'widget' && settings.floating) win.showInactive();
  });
  return win;
}
// T11.5: the widget exists only while it is switched on (about 95 MB for a hidden renderer otherwise). Switching it
// off destroys it; its position was saved on every move, so it comes back in the same place (bottom edge kept,
// 1.4.1). The smoke keeps one hidden widget throughout, as before (it checks the widget without showing it).
function syncWidget() {
  const alive = !!widgetWindow && !widgetWindow.isDestroyed();
  if (settings.floating || smoke) {
    if (!alive) {
      widgetWindow = secureWindow('widget');
      widgetFit = widgetHeight();
      return; // shown on ready-to-show
    }
    if (settings.floating && !smoke) widgetWindow.showInactive();
    else widgetWindow.hide();
  } else if (alive) {
    widgetWindow.destroy();
    widgetWindow = null;
  }
}
function showMain() {
  if (!mainWindow || mainWindow.isDestroyed()) mainWindow = secureWindow('main');
  if (mainWindow.isMinimized()) mainWindow.restore();
  mainWindow.show();
  mainWindow.focus();
}
function applySettings(next) {
  const previous = settings,
    loginChanged = previous.launchAtLogin !== next.launchAtLogin;
  if (loginChanged) {
    try {
      app.setLoginItemSettings(loginOptions(next.launchAtLogin));
    } catch {
      log.warn('main', 'login-item-failed');
      throw inputError('启动项设置未成功，请检查系统登录项设置。');
    }
  }
  settings = next;
  try {
    savePreferences();
  } catch (e) {
    log.warn('main', 'save-preferences-failed', { errno: e?.code });
    settings = previous;
    if (loginChanged) {
      try {
        app.setLoginItemSettings(loginOptions(previous.launchAtLogin));
      } catch {
        log.warn('main', 'login-item-restore-failed');
      }
    }
    throw inputError('设置无法保存，请检查应用数据目录');
  }
  syncWidget();
  widgetWindow?.setMovable(!settings.pinned);
  fitWidget();
  accounts.updateSettings(settings);
  if (previous.updateCheck !== settings.updateCheck) setUpdateCheck();
  if (previous.menubarAccount !== settings.menubarAccount) {
    if (settings.menubarAccount === 'foreground') followFrontApp();
    else follower?.reset();
    updateTray();
  }
  if (previous.language !== settings.language) {
    setMainLanguage(settings.language, systemLanguage());
    buildAppMenu();
    for (const w of [mainWindow, widgetWindow])
      if (w && !w.isDestroyed()) w.setTitle(tm(w === mainWindow ? 'Token 用量助手' : '用量悬浮窗'));
  }
  broadcast();
}
// T20.3 (D27 ③, macOS): follow the coding app in front. Only the bundle id and, for terminals and editors, the
// executable names under them are used, in memory; nothing is saved or logged. Not in smoke mode.
let follower = null,
  activationSubscription = null;
function menubarSettings() {
  return {
    ...settings,
    focusProvider: settings?.menubarAccount === 'foreground' ? follower?.focus?.provider || null : null,
  };
}
function run(file, args) {
  return new Promise((resolve, reject) =>
    execFile(file, args, { timeout: 2000, maxBuffer: 8 * 1024 * 1024 }, (error, stdout) =>
      error ? reject(error) : resolve(String(stdout)),
    ),
  );
}
async function frontApp() {
  const asn = (await run('/usr/bin/lsappinfo', ['front'])).trim();
  if (!/^ASN:0x[0-9a-f]+-0x[0-9a-f]+:$/i.test(asn)) return null;
  return parseLsappinfo(await run('/usr/bin/lsappinfo', ['info', '-only', 'bundleid', '-only', 'pid', asn]));
}
function followFrontApp() {
  if (!isMac || smoke || !menubar) return;
  if (!follower)
    follower = new ForegroundFollower({
      listProcesses: () => run('/bin/ps', ['-axo', 'pid=,ppid=,comm=']),
      onChange: () => {
        updateTray();
        broadcast();
      },
    });
  if (activationSubscription === null)
    activationSubscription = systemPreferences.subscribeWorkspaceNotification(
      'NSWorkspaceDidActivateApplicationNotification',
      (_event, info) => {
        if (settings?.menubarAccount === 'foreground') follower.activated(parseActivation(info));
      },
    );
  frontApp()
    .then((front) => follower.activated(front))
    .catch(() => log.warn('main', 'front-app-unknown'));
}
// T5.2: the update check runs only while enabled, and never in smoke mode (no network there).
function setUpdateCheck() {
  if (!updates) return;
  if (settings.updateCheck && !smoke) updates.start();
  else updates.stop();
}
function openUpdate() {
  const url = updates?.state.latest?.url;
  if (updates?.state.status === 'available' && url?.startsWith(PAGE_PREFIX)) return shell.openExternal(url);
  throw inputError('暂无可查看的新版本。');
}
// T13.1 (D20 ②): Claude Code's user settings, with our helper as the statusLine command.
function claudeConfig() {
  if (smoke || !claudeCollector?.statusCommand) return null;
  return new ClaudeConfig({
    file: settingsFile(process.env, app.getPath('home')),
    helperDir: claudeCollector.home,
    helper: claudeCollector.helper,
    command: claudeCollector.statusCommand,
  });
}
function claudeConfigStatus() {
  try {
    return claudeConfig()?.status() || null;
  } catch {
    return null;
  }
}
async function changeClaudeConfig(action) {
  const config = claudeConfig();
  if (!config) throw inputError('请先连接 Claude 账户。');
  try {
    if (action === 'restore') {
      config.restore();
      log.info('claude-config', 'restored', {});
      return { ...state(), connectionMessage: '已还原 Claude Code 的状态栏设置。' };
    }
    const status = config.status();
    if (status.status === 'unreadable')
      throw inputError('Claude Code 的设置文件格式看不懂，没有修改。请检查 ' + status.file + ' 是不是有效的 JSON。');
    if (status.status === 'blocked')
      throw inputError(
        '你已经设置了自己的 Claude Code 状态栏，Windows 上暂不支持和它并存，没有修改。可以继续用启动脚本打开 Claude Code。',
      );
    const choice = await dialog.showMessageBox(mainWindow, {
      type: 'question',
      buttons: [tm('接入'), tm('取消')],
      defaultId: 0,
      cancelId: 1,
      message: tm('把助手的状态栏组件写进 Claude Code 设置？'),
      detail:
        tm(
          '将修改 {file} 里的 statusLine 一项，其他设置不变；修改前先把原文件备份到助手的数据目录，随时可以在这里还原。',
          {
            file: status.file,
          },
        ) +
        (readSettings(config.file).value?.statusLine
          ? tm('你原来的状态栏命令会继续运行，显示在助手内容的前面。')
          : '') +
        '\n\n' +
        tm(
          '之后在终端里打开的 Claude Code 会话都会把套餐额度交给助手（只在本机，不联网）。Claude 桌面版不运行状态栏命令，桌面版会话请安装额度同步模组。逐请求的 Token 明细仍需用启动脚本打开。',
        ),
    });
    if (choice.response !== 0) return { ...state(), connectionMessage: '' };
    config.install();
    log.info('claude-config', 'installed', {});
    return { ...state(), connectionMessage: '已接入：新打开的终端 Claude Code 会话会自动采集套餐额度。' };
  } catch (e) {
    if (e?.publicMessage) throw e;
    log.warn('claude-config', 'failed', { errno: e?.code });
    throw inputError('Claude Code 设置没有改成，原文件保持不变。请检查该文件的读写权限后重试。');
  }
}
function showNotification(title, body) {
  if (smoke || !Notification.isSupported()) return false;
  const notice = new Notification({ title, body, icon: path.join(__dirname, 'assets', 'app.png'), silent: true });
  notifications.add(notice);
  notice.on('click', showMain);
  notice.on('close', () => notifications.delete(notice));
  notice.on('failed', () => notifications.delete(notice));
  notice.show();
  return true;
}
function quotaAlert(alert) {
  // T14.2: a balance below the user's reminder amount (same currency, every digit as returned).
  if (alert.key?.startsWith('balance:')) {
    const symbol = alert.currency === 'CNY' ? '¥' : alert.currency === 'USD' ? '$' : alert.currency + ' ';
    showNotification(
      (alert.accountLabel ? alert.accountLabel + ' · ' : '') + tm('{currency} 余额偏低', { currency: alert.currency }),
      tm('余额 {balance}，低于 {threshold} 提醒金额。', {
        balance: symbol + formatAmount(alert.total),
        threshold: symbol + alert.threshold,
      }),
    );
    return;
  }
  const name =
    alert.label || tm(alert.key === 'monthly' ? '月度套餐额度' : alert.key === 'five' ? '5 小时额度' : '每周额度');
  const prefix = alert.accountLabel ? alert.accountLabel + ' · ' : '';
  // T22.1: only the platform's reset time is known at this point, so nothing is said about how much is left.
  if (alert.reset) {
    const time = new Date(alert.resetAt).toLocaleString(isEnglish() ? 'en-US' : 'zh-CN', {
      month: 'numeric',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
    showNotification(
      prefix + tm('{name}已到重置时间', { name }),
      tm('重置时间 {time}。新的剩余以平台下次返回为准。', { time }),
    );
    return;
  }
  const detail =
    alert.key === 'monthly'
      ? alert.hasPurchased
        ? tm('仍有购买额度，可在面板查看。')
        : alert.hasFree
          ? tm('仍有免费余额。')
          : tm('请打开面板查看余额与账期。')
      : tm('可打开助手查看重置时间。');
  showNotification(
    prefix + tm(alert.level === 2 ? '{name}已用尽' : '{name}偏低', { name }),
    alert.level === 2
      ? detail
      : tm('剩余 {left}，低于 {threshold}% 提醒阈值。', {
          left: percentText(alert.remaining),
          threshold: settings.threshold,
        }),
  );
}
// T9.3: tray text follows the menu bar — "<1%" below 0.5%, and an explicitly idle window reads "未启用".
function windowText(w) {
  if (w?.unlimited) return tm('不限');
  if (w?.resetState === 'idle' && !w?.exceeded) return tm('未启用');
  return percentText(w?.remainingPercent);
}
function updateTray() {
  if (!tray || !settings) return;
  // T7.5 / T11.2: the menu-bar (Mac) or tray (Windows) icon shows the most urgent account window (menubar-icon.cjs).
  menubar?.update(accounts?.summaries() || [], menubarSettings());
  const credit = currentParts(monitor?.state.parts, monitor?.state.updatedAt)?.credits;
  const balance = monitor?.state.parts.balance;
  const lines =
    accounts?.active.client.capabilities?.balance && !accounts?.active.client.capabilities?.quota
      ? balance?.balances.length
        ? balance.balances.map((b) =>
            tm('{currency} 余额 {amount}', { currency: b.currency, amount: formatAmount(b.total) }),
          )
        : [tm('余额金额暂未返回')]
      : unsubscribed(monitor?.state.parts)
        ? [tm('未订阅')]
        : Array.isArray(credit?.windows)
          ? credit.windows
              .filter((w) => w.applicable !== false)
              .slice(0, 4)
              .map((w) => w.label + ' ' + windowText(w))
          : [
              tm('月度剩余 {amount}', {
                amount: typeof credit?.monthly === 'number' ? '$' + credit.monthly.toFixed(2) : '—',
              }),
              tm('5 小时 {five} · 每周 {week}', { five: windowText(credit?.five), week: windowText(credit?.week) }),
            ];
  // T11.2: on Windows the tooltip lists every account's tightest value, within the system's 127-character limit.
  tray.setToolTip(
    isMac
      ? [tm('Token 用量助手'), accounts?.active.entry.label || tm('未连接'), ...lines].join('\n')
      : trayTooltip(accountOverview(accounts?.summaries() || [], settings), 127, tm),
  );
  trayMenu = Menu.buildFromTemplate([
    ...(updates?.state.status === 'available'
      ? [
          {
            label: tm('发现新版本 {version}，查看…', { version: updates.state.latest.version }),
            click: () => openUpdate(),
          },
          { type: 'separator' },
        ]
      : []),
    { label: tm('打开用量总览'), click: showMain },
    {
      label: tm('显示悬浮窗'),
      type: 'checkbox',
      checked: settings.floating,
      click: (item) => applySettings({ ...settings, floating: item.checked }),
    },
    {
      label: tm('刷新用量'),
      enabled: !!monitor?.key && !monitor?.state.fetching,
      click: () => {
        resumeIfUnlocked();
        monitor.refresh();
      },
    },
    { type: 'separator' },
    {
      label: tm('开机启动'),
      type: 'checkbox',
      checked: settings.launchAtLogin,
      enabled: app.isPackaged,
      click: (item) => applySettings({ ...settings, launchAtLogin: item.checked }),
    },
    { type: 'separator' },
    {
      label: tm('退出助手'),
      click: () => {
        quitting = true;
        app.quit();
      },
    },
  ]);
  // T7.6: on macOS the left click opens the popover panel and the right click shows this menu; setContextMenu would
  // take the left click too. Windows keeps the menu on the right click (T11.2: the left click opens the panel).
  if (!(isMac && menubarPanel)) tray.setContextMenu(trayMenu);
}
// Panel payload (T7.6): every account's panel view model, the theme, and which accounts have an official page.
function panelPayload() {
  const summaries = (accounts?.summaries() || []).map((a) => {
    // T11.3 / T12.1: each account carries the analytics forecast for the panel's pace line (no new prediction).
    const runtime = accounts.runtimes.get(a.id);
    return runtime
      ? { ...a, prediction: forecast(runtime.history.records, Date.now(), runtime.monitor.intervalSeconds) }
      : a;
  });
  const officials = {};
  for (const a of summaries) {
    const runtime = accounts.runtimes.get(a.id);
    officials[a.id] = !!providerDefinition(a.provider)?.officialUrl({
      region: runtime?.entry.region,
      identity: runtime?.monitor.state.parts.identity,
      target: 'usage',
    });
  }
  return {
    ...panelState(summaries, menubarSettings()),
    theme: settings.theme,
    language: settings.language,
    systemLanguage: systemLanguage(),
    officials,
  };
}
function panelOnly(event) {
  if (!menubarPanel || event.sender !== menubarPanel.webContents) throw new Error('请在用量面板中操作');
}
function trusted(event) {
  return (
    ([mainWindow, widgetWindow].some((w) => w && !w.isDestroyed() && w.webContents === event.sender) ||
      (!!menubarPanel?.webContents && menubarPanel.webContents === event.sender)) &&
    event.senderFrame === event.sender.mainFrame &&
    event.senderFrame.url.startsWith(`${APP_ORIGIN}/index.html?surface=`)
  );
}
function mainOnly(event) {
  if (event.sender !== mainWindow?.webContents) throw new Error('请在详细面板中操作');
}
function handle(channel, fn) {
  ipcMain.handle(channel, async (event, value) => {
    if (!trusted(event)) return { ok: false, error: '不受信任的请求' };
    if (menubarPanel?.webContents === event.sender && !PANEL_CHANNELS.has(channel))
      return { ok: false, error: '不受信任的请求' };
    try {
      return { ok: true, value: await fn(event, value) };
    } catch (e) {
      log.warn('ipc', e instanceof ApiError ? 'api-error' : e?.publicMessage ? 'public-error' : 'unexpected', {
        stage: channel,
        status: e instanceof ApiError ? e.status : undefined,
        errno: typeof e?.code === 'string' ? e.code : undefined,
      });
      return {
        ok: false,
        error: e instanceof ApiError ? e.message : e?.publicMessage || '操作未完成，请重试或检查本机设置。',
      };
    }
  });
}
function inputError(message) {
  const e = new Error(message);
  e.publicMessage = message;
  return e;
}
function installIpc() {
  handle('assistant:get-state', () => state());
  // Retry reading the encrypted account list after a failed load (T3.4). Never overwrites the encrypted file.
  handle('assistant:retry-credentials', (event) => {
    mainOnly(event);
    if (connectionBusy) throw inputError('请等待账户连接完成。');
    if (accounts.retryLoad()) accounts.refreshAll();
    broadcast();
    return state();
  });
  handle('assistant:save-billing-group', (event, value) => {
    mainOnly(event);
    if (connectionBusy) throw inputError('请等待账户连接完成。');
    return associations.saveGroup(value);
  });
  handle('assistant:remove-billing-group', (event, id) => {
    mainOnly(event);
    return associations.removeGroup(id);
  });
  handle('assistant:save-account-link', (event, value) => {
    mainOnly(event);
    if (connectionBusy) throw inputError('请等待账户连接完成。');
    return associations.saveRule(value);
  });
  handle('assistant:remove-account-link', (event, id) => {
    mainOnly(event);
    return associations.removeRule(id);
  });
  handle('assistant:analytics', (event, query) => {
    mainOnly(event);
    return analytics.get(query);
  });
  handle('assistant:cancel-analytics', (event, id) => {
    mainOnly(event);
    if (typeof id !== 'string' || id.length > 100) return false;
    return toolSources.cancel(id);
  });
  // The native picker for each tool kind comes from desktop/tool-kinds/ (T5.3b).
  const chooseToolFile = async (kind) => {
    const picker = toolKind(kind)?.picker;
    if (!picker) throw inputError('不支持的工具来源');
    const home = app.getPath('home'),
      homePath = pickerPath(picker, 'defaultHomePath'),
      filePath = pickerPath(picker, 'defaultFilePath');
    const choice = await dialog.showOpenDialog(
      mainWindow,
      picker.type === 'directory'
        ? {
            title: picker.title,
            defaultPath: homePath ? path.join(home, homePath) : home,
            properties: ['openDirectory'],
          }
        : {
            title: picker.title,
            properties: ['openFile'],
            filters: picker.filters,
            // T12.6: open at the default file when it exists, so a found tool is one confirmation away.
            ...(filePath && fs.existsSync(path.join(home, filePath)) ? { defaultPath: path.join(home, filePath) } : {}),
          },
    );
    return choice.canceled ? null : choice.filePaths[0];
  };
  handle('assistant:add-tool-source', async (event, value) => {
    mainOnly(event);
    const file = await chooseToolFile(value?.kind);
    if (!file) return { cancelled: true };
    toolSources.add({ kind: value.kind, label: value.label, file });
    return { cancelled: false };
  });
  // T12.6: tools with data at their default location (existence only); adding still goes through the picker.
  handle('assistant:discover-tools', (event) => {
    mainOnly(event);
    return discoverTools(app.getPath('home'), toolSources.entries);
  });
  handle('assistant:update-tool-source', (event, value) => {
    mainOnly(event);
    return toolSources.update(value?.id, value?.patch);
  });
  handle('assistant:choose-tool-source', async (event, id) => {
    mainOnly(event);
    const source = toolSources.require(id),
      file = await chooseToolFile(source.kind);
    if (!file) return { cancelled: true };
    toolSources.relocate(id, file);
    if (id === 'legacy-zcode') analytics.setFile(file);
    return { cancelled: false };
  });
  handle('assistant:remove-tool-source', async (event, id) => {
    mainOnly(event);
    return toolSources.remove(id);
  });
  handle('assistant:sync-tool-source', async (event, id) => {
    mainOnly(event);
    return toolSources.sync(id, analytics.prices);
  });
  handle('assistant:choose-local', async (event) => {
    mainOnly(event);
    const choice = await dialog.showOpenDialog(mainWindow, {
      title: tm('选择 Zcode 用量数据库'),
      properties: ['openFile'],
      filters: [{ name: tm('SQLite 数据库'), extensions: ['sqlite', 'db', 'sqlite3'] }],
    });
    if (choice.canceled) return { cancelled: true };
    const file = fs.realpathSync(choice.filePaths[0]);
    if (!fs.statSync(file).isFile()) throw inputError('请选择数据库文件');
    analytics.setFile(file);
    const source = toolSources.entries.find((s) => s.kind === 'zcode');
    if (source) toolSources.relocate(source.id, file);
    else toolSources.add({ kind: 'zcode', file });
    broadcast();
    return { cancelled: false };
  });
  handle('assistant:model-price', (event, value) => {
    mainOnly(event);
    try {
      const price = analytics.savePrice(value?.key, value?.price);
      broadcast();
      return price;
    } catch {
      throw inputError('请输入有效的模型单价，单位为所选币种 / 百万 Token。');
    }
  });
  handle('assistant:renderer-ready', (event) => {
    readySurfaces.add(
      event.sender === mainWindow?.webContents
        ? 'main'
        : event.sender === widgetWindow?.webContents
          ? 'widget'
          : 'panel',
    );
    if (smokeRun && readySurfaces.has('main') && readySurfaces.has('widget')) smokeRun.finish();
    return true;
  });
  handle('assistant:connect', async (event, value) => {
    mainOnly(event);
    if (smoke) throw inputError('测试模式不保存真实账户');
    if (connectionBusy) throw inputError('正在连接，请等待当前操作完成。');
    connectionBusy = true;
    broadcast();
    try {
      if (value?.provider === 'codex') {
        const result = await connectCodex(value, {
          accounts,
          tools: toolSources,
          userHome: app.getPath('home'),
          chooseHome: async () => {
            const choice = await dialog.showOpenDialog(mainWindow, {
              title: tm('选择 Codex 配置目录'),
              defaultPath: path.join(app.getPath('home'), '.codex'),
              properties: ['openDirectory'],
            });
            return choice.canceled ? null : choice.filePaths[0];
          },
          chooseExecutable: async ({ message } = {}) => {
            const choice = await dialog.showOpenDialog(mainWindow, {
              title: isMac ? tm('选择官方 Codex.app') : tm('选择官方 Codex 的 codex.exe'),
              message,
              properties: ['openFile'],
              ...(isMac
                ? { defaultPath: '/Applications' }
                : { filters: [{ name: tm('Codex 程序'), extensions: ['exe'] }] }),
            });
            return choice.canceled ? null : choice.filePaths[0];
          },
        });
        if (result.cancelled || result.needsProfileSelection) return result;
        return { ...state(), connectionMessage: result.message };
      }
      let source, connectionMessage;
      if (value?.provider === 'claude') {
        const home = store.file('claude-collector');
        claudeCollector ||= new (require('./claude-collector.cjs').ClaudeCollector)(home);
        claudeCollector.statusLine = claudeStatusText;
        try {
          await claudeCollector.start();
          claudeCollector.generateLauncher();
        } catch (e) {
          log.warn('claude-collector', 'start-failed', { stage: 'connect', errno: e?.code });
          throw inputError('Claude 本机采集器启动失败，请检查端口占用或本机目录权限。');
        }
        value = { ...value, home };
        source = { kind: 'claude-code', file: path.join(home, 'usage.jsonl'), label: 'Claude Code（启动脚本）' };
      }
      await accounts.connect(value);
      if (value.provider === 'claude')
        connectionMessage = monitor.state.parts.credits?.windows?.length
          ? 'Claude 最近额度已载入，请查看同步状态。'
          : 'Claude 组件已就绪，等待首次额度数据。请在项目目录运行生成的 ' + launcherName() + '。';
      if (source && !toolSources.entries.some((s) => s.kind === source.kind && sameFile(s.file, source.file))) {
        try {
          toolSources.add(source);
        } catch {
          log.warn('tool-sources', 'add-failed', { kind: source.kind });
          connectionMessage += ' 工具来源暂未添加，请在工具数据源中检查。';
        }
      }
      if (value.provider === 'claude') {
        try {
          const error = await shell.openPath(value.home);
          if (error) connectionMessage += ' 配置目录未能自动打开，请从工具数据源位置查看启动配置。';
        } catch {
          log.warn('main', 'open-path-failed');
          connectionMessage += ' 配置目录未能自动打开。';
        }
      }
      return { ...state(), connectionMessage };
    } finally {
      connectionBusy = false;
      broadcast();
    }
  });
  handle('assistant:select-account', (event, id) => {
    mainOnly(event);
    if (connectionBusy) throw inputError('请等待当前连接完成。');
    accounts.select(id);
    return state();
  });
  handle('assistant:disconnect', (event) => {
    mainOnly(event);
    if (connectionBusy) throw inputError('请等待当前连接完成。');
    accounts.remove();
    return state();
  });
  handle('assistant:refresh', async () => {
    resumeIfUnlocked(); // T8.3: a manual refresh also ends a pause the system never lifted
    await monitor.refresh();
    return state();
  });
  handle('assistant:settings', (event, value) => {
    if (
      event.sender !== mainWindow?.webContents &&
      Object.keys(value || {}).some((k) => !['pinned', 'floating', 'widgetExpanded'].includes(k))
    )
      throw inputError('请在详细面板修改此设置');
    if (value?.launchAtLogin && !app.isPackaged) throw inputError('请在打包后的桌面版启用开机启动');
    let next;
    try {
      next = patchSettings(settings, value);
    } catch {
      throw inputError('设置值不正确');
    }
    applySettings(next);
    return state();
  });
  handle('assistant:window', (event, action) => {
    if (action === 'show-main') showMain();
    else if (action === 'hide-main') mainWindow.hide();
    else if (action === 'maximize') {
      mainOnly(event);
      mainWindow.isMaximized() ? mainWindow.unmaximize() : mainWindow.maximize();
    } else if (action === 'hide-widget') applySettings({ ...settings, floating: false });
    else if (action === 'quit') {
      mainOnly(event);
      quitting = true;
      app.quit();
    } else throw inputError('不支持的窗口操作');
    return true;
  });
  // Popover panel (T7.6).
  handle('assistant:panel-state', (event) => {
    panelOnly(event);
    return menubarPanel.state();
  });
  handle('assistant:panel-resize', (event, height) => {
    panelOnly(event);
    menubarPanel.resize(height);
    return true;
  });
  handle('assistant:panel-main', (event) => {
    panelOnly(event);
    menubarPanel.hide();
    showMain();
    return true;
  });
  handle('assistant:panel-official', (event, id) => {
    panelOnly(event);
    const runtime = accounts.runtimes.get(String(id));
    if (!runtime) throw inputError('账户不存在');
    const { provider, region } = runtime.entry;
    // Official pages come from the platform registry only (desktop/providers/).
    const url = providerDefinition(provider)?.officialUrl({
      region,
      identity: runtime.monitor.state.parts.identity,
      target: 'usage',
    });
    if (!url) throw inputError('不支持的地址');
    menubarPanel.hide();
    return shell.openExternal(url);
  });
  // T21.1 (D28 ①): a platform's key page or its source file, looked up in the platform registry; the renderer only
  // names the platform, region and kind.
  handle('assistant:provider-link', (_event, value) => {
    const access = providerInfo(String(value?.provider || ''))?.access;
    const url =
      value?.kind === 'source'
        ? access?.source
        : value?.kind === 'keys'
          ? access?.keysUrl[String(value?.region || '')]
          : null;
    if (typeof url !== 'string' || !url.startsWith('https://')) throw inputError('不支持的地址');
    return shell.openExternal(url);
  });
  // T21.1: the clipboard is read only when the user clicks 「粘贴」 in the connection form; never logged.
  handle('assistant:paste-key', () => String(clipboard.readText() || '').slice(0, 8192));
  // T14.3: the fixed status page of the active platform (provider-status.cjs), opened in the browser.
  handle('assistant:open-status-page', () => {
    const url = ProviderStatus.page(accounts.active.entry.provider);
    if (!url) throw inputError('不支持的地址');
    return shell.openExternal(url);
  });
  handle('assistant:official', (_event, target) => {
    if (!['usage', 'studio'].includes(target)) throw inputError('不支持的地址');
    const { provider, region } = accounts.active.entry;
    // Official pages come from the platform registry (desktop/providers/, T5.3a).
    const url = providerDefinition(provider)?.officialUrl({ region, identity: monitor.state.parts.identity, target });
    if (!url) throw inputError('不支持的地址');
    return shell.openExternal(url);
  });
  // Diagnostics export (T3.3): preview first; saving writes exactly the previewed text, nothing else.
  handle('assistant:diagnostics-preview', (event) => {
    mainOnly(event);
    diagnosticsText = JSON.stringify(
      buildDiagnostics({
        app: {
          version: app.getVersion(),
          packaged: app.isPackaged,
          electron: process.versions.electron,
          chrome: process.versions.chrome,
          node: process.versions.node,
        },
        system: { platform: process.platform, arch: process.arch, release: process.getSystemVersion() },
        settings,
        credentialIssue: accounts.issue,
        accounts: accounts.entries.map((e) => ({
          provider: e.provider,
          region: e.region,
          active: e.id === accounts.activeId,
          monitor: accounts.runtimes.get(e.id)?.monitor.state,
        })),
        sources: toolSources?.list() || [],
        logLines: log.tail(500),
        now: Date.now,
      }),
      null,
      2,
    );
    return diagnosticsText;
  });
  handle('assistant:diagnostics-save', async (event) => {
    mainOnly(event);
    if (!diagnosticsText) throw inputError('请先生成诊断信息预览。');
    const text = diagnosticsText,
      stamp = new Date().toISOString().slice(0, 16).replace(/[-:]/g, '').replace('T', '-');
    const choice = await dialog.showSaveDialog(mainWindow, {
      title: tm('保存诊断信息'),
      defaultPath: `TokenUsageAssistant-diagnostics-${stamp}.json`,
      filters: [{ name: 'JSON', extensions: ['json'] }],
    });
    if (choice.canceled || !choice.filePath) return false;
    try {
      fs.writeFileSync(choice.filePath, text + '\n', { encoding: 'utf8', mode: 0o600 });
    } catch (e) {
      log.warn('main', 'diagnostics-save-failed', { errno: e?.code });
      throw inputError('诊断信息未能保存，请换一个位置重试。');
    }
    log.info('main', 'diagnostics-saved', { count: text.length });
    return true;
  });
  // T13.4: the tool records the analysis shows (same range, sources and filters) as a CSV file the user saves.
  handle('assistant:export-csv', async (event, query) => {
    mainOnly(event);
    if (!query || typeof query !== 'object' || query.source !== 'tools') throw inputError('只能导出工具用量明细。');
    const result = await toolSources.query(query, analytics?.prices || {}, { operation: 'export' });
    if (!Array.isArray(result?.rows)) throw inputError(result?.message || '用量明细暂时无法导出，请稍后重试。');
    if (!result.rows.length) throw inputError('当前范围和筛选下没有可导出的记录。');
    const text = toolRecordsCsv(result.rows, {
      sources: Object.fromEntries(toolSources.entries.map((s) => [s.id, s.label || toolKind(s.kind)?.defaultLabel])),
      accounts: Object.fromEntries((associations?.publicState().groups || []).map((g) => [g.id, g.label])),
      tools: Object.fromEntries(TOOL_KINDS.map((k) => [k.kind, k.defaultLabel])),
    });
    const stamp = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const choice = await dialog.showSaveDialog(mainWindow, {
      title: tm('导出用量明细'),
      defaultPath: `TokenUsageAssistant-usage-${String(query.range || 'today').replace(/[^\w-]/g, '')}-${stamp}.csv`,
      filters: [{ name: 'CSV', extensions: ['csv'] }],
    });
    if (choice.canceled || !choice.filePath) return { cancelled: true };
    try {
      fs.writeFileSync(choice.filePath, text, { encoding: 'utf8', mode: 0o600 });
    } catch (e) {
      log.warn('main', 'csv-export-failed', { errno: e?.code });
      throw inputError('用量明细未能保存，请换一个位置重试。');
    }
    log.info('main', 'csv-exported', { count: result.rows.length });
    return { count: result.rows.length, truncated: !!result.truncated, partial: result.status !== 'ready' };
  });
  handle('assistant:show-status-command', (event) => {
    mainOnly(event);
    if (!settings.statusExport || !statusExport || !fs.existsSync(statusExport.command))
      throw inputError('请先开启「命令行读取额度」。');
    shell.showItemInFolder(statusExport.command);
    return true;
  });
  handle('assistant:claude-config', (event, action) => {
    mainOnly(event);
    return changeClaudeConfig(action === 'restore' ? 'restore' : 'install');
  });
  handle('assistant:open-update', (event) => {
    mainOnly(event);
    return openUpdate();
  });
  // T12.8: the first click downloads the announced update, the second quits and runs the installer.
  handle('assistant:download-update', (event) => {
    mainOnly(event);
    if (!installer?.supported || updates?.state.status !== 'available') throw inputError('暂无可安装的新版本。');
    installer.download();
    return installer.state;
  });
  handle('assistant:install-update', (event) => {
    mainOnly(event);
    if (!installer?.install()) throw inputError('更新还没有下载完成。');
    quitting = true;
    return true;
  });
  handle('assistant:test-notification', (event) => {
    mainOnly(event);
    if (!settings.notifications) throw inputError('请先开启额度提醒');
    if (
      !showNotification(
        tm('Token 用量助手'),
        tm('提醒已就绪：剩余额度低于 {threshold}% 时通知你。', { threshold: settings.threshold }),
      )
    )
      throw inputError('当前系统不支持通知，请检查系统通知设置');
    return true;
  });
}
// Live view of the main-process state for the smoke module (T5.4); getters so it always sees current values.
function smokeContext() {
  return {
    get monitor() {
      return monitor;
    },
    get analytics() {
      return analytics;
    },
    get mainWindow() {
      return mainWindow;
    },
    get widgetWindow() {
      return widgetWindow;
    },
    get settings() {
      return settings;
    },
    get tray() {
      return tray;
    },
    get menubar() {
      return menubar;
    },
    get menubarPanel() {
      return menubarPanel;
    },
    get accounts() {
      return accounts;
    },
    get store() {
      return store;
    },
    get toolSources() {
      return toolSources;
    },
    get associations() {
      return associations;
    },
    readySurfaces,
    applySettings,
    setQuitting: () => (quitting = true),
  };
}
if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on('second-instance', showMain);
  app
    .whenReady()
    .then(async () => {
      store = new LocalStore(app.getPath('userData'), safeStorage);
      const saved = store.settings();
      settings = saved.preferences;
      setMainLanguage(settings.language, systemLanguage());
      bounds = saved.bounds;
      const root = path.resolve(__dirname, '..', 'dist', 'client');
      protocol.handle('companion', (request) => {
        try {
          const url = new URL(request.url);
          if (url.host !== 'app') return new Response('', { status: 403 });
          const file = path.resolve(root, '.' + decodeURIComponent(url.pathname));
          if (!file.startsWith(root + path.sep) || !fs.statSync(file).isFile())
            return new Response('', { status: 404 });
          const type =
            {
              '.html': 'text/html; charset=utf-8',
              '.js': 'text/javascript; charset=utf-8',
              '.css': 'text/css; charset=utf-8',
              '.woff2': 'font/woff2',
              '.woff': 'font/woff',
              '.png': 'image/png',
              '.svg': 'image/svg+xml',
            }[path.extname(file)] || 'application/octet-stream';
          return new Response(fs.readFileSync(file), {
            headers: {
              'Content-Type': type,
              'Content-Security-Policy':
                "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data:; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
            },
          });
        } catch {
          return new Response('', { status: 404 });
        }
      });
      const factory = smokeMode
        ? smokeMode.clientFactory(createClient)
        : (provider, region) => createClient(provider, region, (...args) => net.fetch(...args));
      accounts = new AccountManager({ store, settings, clientFactory: factory, notify: quotaAlert });
      accounts.load();
      syncActive();
      analytics = new AnalyticsService({ store, monitor, history, client: accounts.active.client });
      if (smokeMode) analytics.file = smokeMode.createDatabase(store.root || app.getPath('userData'));
      toolSources = new ToolSources({ store, legacyFile: analytics.file });
      analytics.tools = toolSources;
      if (!smoke && fs.existsSync(store.file('claude-collector/collector.json'))) {
        claudeCollector = new (require('./claude-collector.cjs').ClaudeCollector)(store.file('claude-collector'));
        claudeCollector.statusLine = claudeStatusText;
        try {
          await claudeCollector.start();
          claudeCollector.generateLauncher();
          // T13.1: a moved or updated app keeps working in sessions connected through Claude Code's settings.
          try {
            claudeConfig()?.refresh();
          } catch {
            log.warn('claude-config', 'refresh-failed', {});
          }
        } catch (e) {
          log.warn('claude-collector', 'start-failed', { stage: 'startup', errno: e?.code });
          claudeCollector.issue = 'Claude 本地采集端口不可用，请重启或重新连接。';
        }
      }
      associations = new Associations({ store, accounts, tools: toolSources });
      toolSources.associations = associations;
      analytics.associations = associations;
      associations.on('change', () => {
        toolSources.cancel();
        broadcast();
      });
      toolSources.on('change', broadcast);
      toolSources.on('status', broadcast);
      accounts.on('change', broadcast);
      try {
        let icon = nativeImage.createFromPath(path.join(__dirname, 'assets', 'tray.png'));
        if (isMac) {
          icon = icon.resize({ width: 18, height: 18 });
          icon.setTemplateImage(true);
        }
        // T7.3 POC only: let the POC status item stand in for this one to measure the real space.
        tray = menubarPoc && process.env.TUA_MENUBAR_REPLACE === '1' ? null : new Tray(icon);
        if (tray) {
          // macOS: visibility changes (the system hides items next to the notch) reach the settings and overview
          // notices. Windows (T11.2): the same status as a ring-only tray icon, and the same panel on a left click.
          menubar = new MenubarIcon({ tray, staticImage: icon, onHidden: () => broadcast() });
          menubarPanel = new MenubarPopover({
            tray,
            url: `${APP_ORIGIN}/index.html?surface=panel`,
            preload: path.join(__dirname, 'preload.cjs'),
            devTools: !app.isPackaged,
            payload: panelPayload,
            protect: () => settings?.panelProtect !== false,
          });
          tray.on('click', () => menubarPanel.toggle());
          if (isMac) tray.on('right-click', () => trayMenu && tray.popUpContextMenu(trayMenu));
          else
            tray.on('double-click', () => {
              menubarPanel.hide();
              showMain();
            });
        }
      } catch {
        log.warn('main', 'tray-failed');
        tray = null;
      }
      if (settings.menubarAccount === 'foreground') followFrontApp();
      if (isMac && !app.isPackaged)
        app.dock?.setIcon(nativeImage.createFromPath(path.join(__dirname, 'assets', 'app.png')));
      buildAppMenu();
      mainWindow = secureWindow('main');
      syncWidget();
      installIpc();
      if (islandPoc) require(path.join(__dirname, 'island-poc', 'index.cjs')).start();
      if (menubarPoc) require(path.join(__dirname, 'menubar-poc', 'index.cjs')).start();
      if (smokeMode) smokeRun = smokeMode.attach(smokeContext());
      else accounts.refreshAll();
      updates = new UpdateChecker({
        currentVersion: app.getVersion(),
        fetch: (...args) => net.fetch(...args),
        onChange: () => broadcast(),
      });
      providerStatus = new ProviderStatus({ fetch: (...args) => net.fetch(...args), onChange: () => broadcast() });
      // T13.5: never in smoke mode (the isolated test directory has no real accounts to export).
      if (!smoke) statusExport = new StatusExport({ dir: store.file('cli') });
      installer = new AutoInstaller({
        supported: !smoke && canInstall({ platform: process.platform, isPackaged: app.isPackaged, env: process.env }),
        onChange: () => broadcast(),
      });
      setUpdateCheck();
      powerMonitor.on('resume', () => {
        if (!resumeIfUnlocked()) accounts.refreshAll();
      });
      // T4.4: no account queries while the screen is locked; unlocking resumes with a staggered refresh.
      // T8.3: while paused, check every minute whether the screen is still locked, in case unlock-screen never comes.
      powerMonitor.on('lock-screen', () => {
        accounts.pauseAll();
        clearInterval(lockCheck);
        lockCheck = setInterval(resumeIfUnlocked, 60000);
        lockCheck.unref?.();
      });
      powerMonitor.on('unlock-screen', () => {
        clearInterval(lockCheck);
        accounts.resumeAll();
      });
      broadcast();
    })
    .catch((e) => {
      log.error('main', 'startup-failed', { errno: typeof e?.code === 'string' ? e.code : undefined });
      log.flushSync();
      smokeMode?.startupFailed();
      app.exit(1);
    });
  app.on('activate', () => {
    if (app.isReady() && settings) showMain();
  });
  app.on('before-quit', () => {
    quitting = true;
    if (activationSubscription !== null) systemPreferences.unsubscribeWorkspaceNotification(activationSubscription);
    menubar?.dispose();
    menubarPanel?.dispose();
    accounts?.dispose();
    toolSources?.dispose();
    claudeCollector?.close();
    clearTimeout(saveTimer);
    try {
      if (settings && store) savePreferences();
    } catch (e) {
      log.warn('main', 'save-on-quit-failed', { errno: e?.code });
    }
    log.info('main', 'quit');
    log.flushSync();
  });
  app.on('window-all-closed', () => {
    if (!tray) app.quit();
  });
}
