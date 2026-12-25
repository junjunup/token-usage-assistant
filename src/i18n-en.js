// T14.4 (D21 ④): English text for the interface, keyed by the Chinese source string (see i18n.js). Keys are the
// trimmed source; text that is not listed here stays Chinese. Product and platform names are kept as they are.
const minutesText = (s) =>
  s
    .replace(/(\d+) 天/, '$1 d')
    .replace(/(\d+) 小时/, '$1 h')
    .replace(/(\d+) 分钟/, '$1 min')
    .replace(/\s+/g, ' ')
    .trim();
// Window names reused inside the pace line.
const windowOne = (s) => EN[s] || EN_PATTERNS.reduce((r, [p, f]) => (r === s && p.test(s) ? s.replace(p, f) : r), s);
const windowName = (s) => s.split(' · ').map(windowOne).join(' · ');

export const EN = {
  // Shell, navigation and page headings
  'Token 用量助手': 'Token Usage Assistant',
  主导航: 'Main navigation',
  返回用量总览: 'Back to overview',
  用量总览: 'Overview',
  用量分析: 'Analytics',
  覆盖范围报告: 'Coverage report',
  账户与设置: 'Accounts & settings',
  // T16.1 (D23): page tabs
  设置: 'Settings',
  用量明细: 'Details',
  数据覆盖: 'Coverage',
  账户: 'Accounts',
  本机工具: 'Local tools',
  提醒: 'Alerts',
  外观与系统: 'Appearance & system',
  高级: 'Advanced',
  '/ 提醒': '',
  '/ 外观与系统': '',
  '/ 账户关联': '',
  // T16.2 (D23): overview — account management link and local tool usage
  管理账户: 'Manage accounts',
  本机工具用量: 'Local tool usage',
  '/ 本机工具用量': '',
  '本机工具统计，不与上面的账户相加': 'Local tool statistics, never added to the accounts above',
  '来自本机编程工具自己记下的用量（已报告的 Token），只覆盖已添加的来源和它们记录到的时段，不是账户数据，也不是账单。默认不归属任何账户。':
    'Usage the coding tools on this computer recorded themselves (reported tokens). It covers only the sources you added and the periods they recorded; it is not account data and not a bill, and belongs to no account by default.',
  '还没有添加本机工具。添加后，这里显示 Claude Code、Codex 等工具今天和最近 7 天用了多少 Token。':
    'No local tools added yet. Once added, this shows how many tokens Claude Code, Codex and other tools used today and over the last 7 days.',
  添加本机工具: 'Add local tools',
  今天: 'Today',
  各来源用量: 'Usage by source',
  来源: 'Source',
  状态: 'Status',
  已知部分: 'known part',
  ' · 已知部分': ' · known part',
  '{v0} 条记录': '{v0} records',
  管理本机工具: 'Manage local tools',
  查看明细: 'View details',
  // T17.1 (D24): found tools on the overview
  '本机发现、尚未添加': 'Found on this computer, not added yet',
  '点「添加」后在系统选择框里确认位置': 'After you click Add, confirm the location in the system picker',
  '桌面版和命令行的会话都记在这里，不需要启动脚本':
    'Sessions from the desktop app and the command line are both recorded here; no launch script needed',
  不再提示: "Don't remind me",
  '显示已忽略的 {v0} 个发现': 'Show {v0} ignored finds',
  'Claude Code（启动脚本）': 'Claude Code (launch script)',
  // T17.3 (D24): settings account list
  '编辑 ·': 'Editing ·',
  '/ 账户': '',
  '已保存 {v0} 个账户，最多 20 个；每个账户独立刷新、独立提醒。':
    '{v0} accounts saved (up to 20); each refreshes and alerts on its own.',
  '还没有账户。添加一个官方套餐或按量账户开始监测。': 'No accounts yet. Add a plan or pay-as-you-go account to start.',
  添加账户: 'Add account',
  取消添加: 'Cancel',
  // T17.8 (D24): saved accounts that cannot be read
  已保存的账户暂时读不出来: 'Saved accounts cannot be read right now.',
  '本机账户列表暂时读不出来，已有加密文件未被覆盖。':
    'The saved account list could not be read; the encrypted file was left untouched.',
  '常见原因是钥匙串还没有允许这个版本读取：点「重新读取」，在系统弹窗里选「始终允许」。':
    'Usually the Keychain has not let this version in yet: choose Read again, then Always Allow in the system prompt.',
  '点「重新读取」再试一次；仍然失败时请导出诊断信息反馈。':
    'Choose Read again to retry; if it still fails, export diagnostics and report it.',
  // T17.9
  查看本机工具: 'View local tools',
  // T17.5
  暂无预测: 'No forecast yet',
  已保存的账户: 'Saved accounts',
  平台与站点: 'Platform and site',
  上次成功: 'Last success',
  总览当前显示: 'Shown on the overview',
  数据未更新: 'Not updated',
  正常: 'OK',
  // T17.2 (D24): account status on cards and the panel
  'Key 已失效或被撤销': 'The key was rejected or revoked',
  '，显示': '; showing the value from',
  '连接中断 · 上次的值': 'Offline · last value',
  连接中断: 'Offline',
  'Key 已失效，请在主窗口重新连接；显示的是上次成功的值。':
    'The key was rejected; reconnect in the main window. Showing the last successful value.',
  'Key 已失效，请在主窗口重新连接。': 'The key was rejected; reconnect in the main window.',
  '/ 账户详情': '',
  '· 点上面的卡片切换': '· pick another card above to switch',
  切换浅色模式: 'Switch to light mode',
  切换深色模式: 'Switch to dark mode',
  统计口径说明: 'How figures are counted',
  收起到系统托盘: 'Minimize to tray',
  最大化或还原: 'Maximize or restore',
  关闭面板并留在托盘: 'Close the window and keep running in the tray',
  详细面板内容: 'Main content',
  '掌握使用节奏，安心专注下一次创作。': 'Know your pace, and focus on the work.',
  '看清消耗的变化，也看清每一份用量的去向。': 'See how usage changes, and where every token goes.',
  '看清本机记录覆盖了哪些时段、缺了什么，以及哪些记录已归入账户。':
    'Which periods local records cover, what is missing, and which records belong to an account.',
  '本机连接账户，让助手按你的节奏工作。': 'Connect accounts on this computer and set how the assistant works.',
  正在刷新: 'Refreshing',
  刷新: 'Refresh',
  收起悬浮窗: 'Hide widget',
  显示悬浮窗: 'Show widget',
  返回总览: 'Back to overview',
  '桌面版界面预览 · 示例数据': 'Desktop preview · sample data',
  原生功能请在桌面应用中使用: 'Native features work in the desktop app',
  '正在加载用量助手…': 'Loading…',
  操作未完成: 'Something went wrong',
  '操作未完成，请重试。': 'Something went wrong. Please try again.',
  知道了: 'Got it',
  '托盘图标可能收在任务栏的「^」里。想一直显示：任务栏设置 → 其他系统托盘图标，打开「Token 用量助手」。左键点它打开用量面板。':
    'The tray icon may be hidden behind “^” on the taskbar. To keep it visible: Taskbar settings → Other system tray icons → turn on “Token 用量助手”. Left-click it to open the usage panel.',

  // Update note
  正在查找: 'Looking for the installer of',
  '的安装包…': '…',
  正在下载: 'Downloading',
  已下载并核对: 'downloaded and verified',
  重启并安装: 'Restart and install',
  发现新版本: 'New version',
  '· 当前': '· current',
  重新下载: 'Download again',
  下载并安装: 'Download and install',
  查看新版本: 'View release',
  '这个版本在安装包仓库里没有自动更新文件，请到发布页手动下载。':
    'This release has no update file in the installer repository. Please download it from the release page.',
  '下载的安装包与校验值不一致，已放弃，请到发布页手动下载。':
    'The download did not match its checksum and was discarded. Please download it from the release page.',
  '下载没有完成，请检查网络后重试，或到发布页手动下载。':
    'The download did not finish. Check your network and retry, or download it from the release page.',

  // Settings: preferences
  额度提醒: 'Quota alerts',
  '套餐账户独立监测，窗口低于阈值或用尽时提醒，到了重置时间再提醒一次；按量余额不使用百分比阈值。':
    'Each plan account is watched on its own: it alerts when a window drops below the threshold or is used up, and once more when its reset time comes; pay-as-you-go balances do not use the percentage.',
  开启额度提醒: 'Turn on quota alerts',
  悬浮窗: 'Floating widget',
  '独立桌面窗口，关闭主面板后仍可查看额度。':
    'A small desktop window that keeps showing quota after the main window closes.',
  开启悬浮窗: 'Turn on the floating widget',
  开机启动: 'Launch at login',
  '需要在系统设置的登录项中允许启动。': 'Allow it under Login Items in System Settings.',
  '系统已登记登录启动，登录后在菜单栏运行。': 'Registered with the system; it runs in the menu bar after login.',
  '在系统登录时启动；测试版需在 Mac 上验证登记结果。':
    'Starts at login; for test builds, check the registration on your Mac.',
  '登录 Windows 后在托盘中运行。': 'Runs in the tray after you sign in to Windows.',
  '打包后的桌面版可启用此项。': 'Available in the packaged desktop app.',
  开启开机启动: 'Turn on launch at login',
  检查更新: 'Check for updates',
  '每 24 小时检查一次；有新版本时点一下即可下载安装':
    'Checks every 24 hours; one click downloads and installs a new version',
  '启动时和每 24 小时向 GitHub 请求公开版本列表，不发送账户或设备信息。发现新版本后，点「下载并安装」才从安装包仓库下载安装包并核对校验值，下载完再点「重启并安装」；不会自动下载，也不会在退出时自动安装。':
    'At start and every 24 hours the public release list is requested from GitHub, with no account or device information. When a new version is out, “Download and install” downloads the installer and checks its checksum; “Restart and install” then runs it. Nothing downloads or installs on its own.',
  '每 24 小时检查一次，只提示不下载': 'Checks every 24 hours and only tells you',
  '启动时和每 24 小时向 GitHub 请求公开版本列表，不发送账户或设备信息。':
    'At start and every 24 hours the public release list is requested from GitHub, with no account or device information.',
  开启检查更新: 'Turn on update checks',
  '最近没连上 GitHub，会自动重试；上次查到是 {v0}':
    'GitHub could not be reached lately; retrying automatically. Last successful check: {v0}',
  '还没连上 GitHub，不知道有没有新版本；会自动重试':
    'GitHub has not been reached yet, so a newer version may exist; retrying automatically',
  'Claude Code 状态栏': 'Claude Code status line',
  '在 Claude Code 底部显示本会话额度和最紧的其他账户':
    "Show this session's quota and the tightest other account at the bottom of Claude Code",
  '对用助手生成的启动脚本打开的会话，以及「接入所有会话」后的所有 Claude Code 会话生效，例如「Claude 5h 60% · 最紧 OpenRouter 35%」。文字由本机助手算好后交给状态栏，不联网；关闭时状态栏照旧只显示采集状态。':
    'Applies to sessions started with the generated launcher, and to every Claude Code session after “connect all sessions”, e.g. “Claude 5h 60% · tightest OpenRouter 35%”. The text is computed by the local assistant, without network access; when off, the status line shows only the collection status.',
  '在 Claude Code 状态栏显示额度': 'Show quota in the Claude Code status line',
  命令行读取额度: 'Command-line quota',
  运行: 'Run',
  '（加 --text 输出文字）': '(add --text for plain text)',
  在文件夹中显示: 'Show in folder',
  '生成一个命令，打印全部账户的额度（JSON 或文字）': "A command that prints every account's quota (JSON or text)",
  '开启后，助手在自己的数据目录里保存一份额度快照，并放一个命令（Mac 为 tua-status，Windows 为 tua-status.cmd）打印它，方便脚本和其他工具读取。只含额度百分比、重置时间和余额，不含密钥；不开放网络端口。助手关闭时命令显示最后一次的值和时间；关闭此项会删除这些文件。':
    'When on, the assistant keeps a quota snapshot in its data folder with a command that prints it (tua-status on Mac, tua-status.cmd on Windows) for scripts and other tools. Only quota percentages, reset times and balances, never keys; no network port. While the assistant is closed the command shows the last values and their time; turning this off deletes the files.',
  开启命令行读取额度: 'Turn on command-line quota',
  服务商状态: 'Provider status',
  在账户详情显示平台官方状态页的当前状态: "Show the platform's official status page on the account details",
  '开启后每 5 分钟访问一次已连接平台的公开状态页（不带任何凭据），目前支持 Anthropic（Claude）、OpenAI（Codex）、Moonshot（Kimi 开放平台）、MiniMax；其他平台没有可读取的状态接口，不显示。只作提示，不影响额度、余额和菜单栏颜色。':
    'When on, the public status pages of connected platforms are read every 5 minutes (no credentials): Anthropic (Claude), OpenAI (Codex), Moonshot (Kimi Open Platform) and MiniMax; other platforms have no readable status page. A hint only: quota, balances and menu-bar colours are unaffected.',
  显示服务商状态: 'Show provider status',
  提醒阈值: 'Alert threshold',
  '任一窗口低于阈值时通知。': 'Notify when any window drops below it.',
  '低于 {v0}%': 'Below {v0}%',
  余额提醒金额: 'Balance reminder',
  '按量余额低于这个金额时变色并通知；人民币和美元分开设置，不换汇。留空表示不提醒。':
    'Pay-as-you-go balances below this amount turn amber and notify you; CNY and USD are set separately, never converted. Leave empty for no reminder.',
  不提醒: 'None',
  '请填写不超过两位小数的金额，留空表示不提醒。': 'Enter an amount with at most two decimals, or leave it empty.',
  自动刷新: 'Auto refresh',
  '查询失败时自动降低频率，联网后恢复。': 'Slows down after failures and recovers once back online.',
  自动刷新间隔: 'Refresh interval',
  '每 {v0}': 'Every {v0}',
  '{v0} 分钟': '{v0} min',
  '{v0} 秒': '{v0} s',
  深色外观: 'Dark appearance',
  '同时应用到主面板和悬浮窗。': 'Applies to the main window and the widget.',
  开启深色外观: 'Turn on dark appearance',
  语言: 'Language',
  '界面语言；跟随系统时，中文系统显示中文，其他显示英文。':
    'Interface language. “System” uses Chinese on a Chinese system and English otherwise.',
  跟随系统: 'System',
  设置自动保存在本机: 'Settings are saved on this computer',
  导出诊断信息: 'Export diagnostics',
  '已请求系统显示测试通知。': 'A test notification was requested.',
  测试通知: 'Test notification',
  菜单栏: 'Menu bar',
  托盘: 'Tray',
  // Whole phrases: the halves used to be joined without spaces ("Menu baricon and panel").
  菜单栏图标与面板: 'Menu bar icon and panel',
  托盘图标与面板: 'Tray icon and panel',
  '托盘图标只画刻度环：亮起的部分是剩余最少的账户窗口，悬停可看各账户的数值，左键打开用量面板。Windows 可能把它收在任务栏的「^」里，想一直显示：任务栏设置 → 其他系统托盘图标（Windows 10 为「选择哪些图标显示在任务栏上」），打开「Token 用量助手」。':
    'The tray icon is a gauge ring: the lit part is the account window with the least left; hover for each account, left-click for the usage panel. Windows may hide it behind “^”; to keep it visible: Taskbar settings → Other system tray icons (Windows 10: “Select which icons appear on the taskbar”) → turn on “Token 用量助手”.',
  '菜单栏空间不足，图标已被系统隐藏。可改用「① 只有刻度环」，或减少其他菜单栏图标。':
    'The menu bar is full and the system hid the icon. Try “① Ring only”, or remove other menu-bar icons.',
  '菜单栏空间不足，用量图标已被系统隐藏。可改用「① 只有刻度环」，或减少其他菜单栏图标。':
    'The menu bar is full and the system hid the usage icon. Try “① Ring only”, or remove other menu-bar icons.',
  图标形态: 'Icon style',
  图标显示最紧急的账户窗口: 'The icon shows the most urgent account window',
  '① 约 34pt 宽；② 约 60–95pt、③ 约 75–100pt，随数值长短变化；放不下时系统会把图标藏到刘海后面。':
    '① about 34 pt wide; ② about 60–95 pt and ③ about 75–100 pt depending on the value; when space runs out the system hides the icon behind the notch.',
  菜单栏图标形态: 'Menu-bar icon style',
  '① 只有刻度环': '① Ring only',
  '② 刻度环 + 数值': '② Ring + value',
  '③ 两行小字': '③ Two lines',
  菜单栏显示用量: 'Show usage in the menu bar',
  托盘显示用量: 'Show usage in the tray',
  '关闭后菜单栏只显示静态 Logo，适合屏幕共享或演示；菜单栏图标不受截屏保护。':
    'When off, the menu bar shows only the static logo, for screen sharing or demos; the menu bar icon is not protected from screenshots.',
  '关闭后托盘只显示静态 Logo，适合屏幕共享或演示；托盘图标不受截屏保护。':
    'When off, the tray shows only the static logo, for screen sharing or demos; the tray icon is not protected from screenshots.',
  告警时变色: 'Alert colours',
  '剩余低于提醒阈值时显示琥珀色，额度用尽时显示红色；关闭后始终单色。':
    'Amber below the alert threshold, red when exhausted; single-colour when off.',
  '剩余低于提醒阈值时整个刻度环带琥珀色，额度用尽时整环变红；关闭后始终单色。':
    'The whole ring turns amber below the alert threshold and red when exhausted; single-colour when off.',
  面板截屏与共享保护: 'Protect the panel from capture',
  '开启后，系统截图、录屏和屏幕共享通常拍不到弹出面板；部分使用新版系统接口的软件可能例外。':
    'When on, screenshots, recordings and screen sharing usually cannot capture the panel; some apps using newer system APIs may still can.',

  // Overview (Command Code)
  '连接账户，开始监测': 'Connect an account to start',
  '支持 DeepSeek 官方按量，以及 ChatGPT / Codex、Claude、GLM、MiniMax、火山与 Command Code 套餐。':
    'Supports DeepSeek pay-as-you-go and ChatGPT / Codex, Claude, GLM, MiniMax, Volcengine and Command Code plans.',
  连接账户: 'Connect account',
  '正在同步所选时段…': 'Syncing the selected period…',
  'Token 与费用按所选时段统计，额度窗口显示当前状态':
    'Tokens and cost cover the selected period; quota windows show the current state',
  组织汇总: 'organization total',
  账户汇总: 'account total',
  尚未连接账户: 'No account connected',
  菜单栏设置: 'Menu-bar settings',
  '已保留上次成功数据。': 'The last successful data is kept.',
  重新读取: 'Read again',
  重新连接: 'Reconnect',
  重试: 'Retry',
  '/ 月度套餐额度': '',
  当前账期: 'Current billing period',
  月度剩余额度: 'Monthly credits left',
  '账期额度 {v0} · 已用 {v1}': 'Period credits {v0} · used {v1}',
  '账期总额度暂缺，先显示账户余额': 'Period total unavailable; showing the account balance',
  '剩余 {v0}%': '{v0}% left',
  '余额独立于 5 小时 / 每周窗口': 'Separate from the 5-hour / weekly windows',
  '账期结束 {v0}': 'Period ends {v0}',
  账期结束时间待同步: 'Period end not synced yet',
  月度套餐额度剩余: 'Monthly credits left',
  '账期额度按同次同步的余额＋已用计算': 'Period credits = balance + used, from the same sync',
  缺少有效账期或月度消耗时不推算百分比: 'No percentage without a valid period and monthly spend',
  '月额度已耗尽，仍有购买余额': 'Monthly credits used up; purchased credits remain',
  '月额度已耗尽，另有免费余额': 'Monthly credits used up; free credits remain',
  '月额度已耗尽，请查看其他余额或等待新账期':
    'Monthly credits used up; check other balances or wait for the next period',
  '短周期窗口有剩余，也需要月余额支持套餐使用': 'Short windows with quota left still need monthly credits',
  购买: 'Purchased',
  免费: 'Free',
  '· 免费': '· Free',
  额度说明: 'About quotas',
  '/ 额度窗口': '',
  '上次数据 ·': 'Last data ·',
  '上次数据 · {v0}': 'Last data · {v0}',
  每个窗口独立计算: 'Each window is counted on its own',
  额度显示方式: 'Quota display',
  剩余: 'left',
  已用: 'used',
  额度: 'quota',
  不限: 'Unlimited',
  当前未设窗口限制: 'No window limit right now',
  '已用 {v0} / {v1}': 'Used {v0} / {v1}',
  等待额度数据: 'Waiting for quota data',
  '额度按费用计算，不能直接换算为剩余 Token。': 'Quota is measured in cost and cannot be converted to tokens.',
  '输入与输出 Token 构成': 'Input and output tokens',
  '输入 Token': 'Input tokens',
  '输出 Token': 'Output tokens',
  '全历史累计 · 账期范围未确认': 'All-time total · billing period not confirmed',
  '输入与输出合计 · {v0}累计': 'Input + output · {v0}',
  连接后显示账户汇总: 'Shown after connecting',
  总请求数: 'Requests',
  次: '',
  套餐待同步: 'Plan not synced yet',
  账期未确认: 'Period not confirmed',
  汇总明细: 'Summary details',
  统计项: 'Item',
  汇总值: 'Value',
  范围: 'Scope',
  '全部 Token': 'All tokens',
  累计费用: 'Total cost',
  购买额度余额: 'Purchased credits',
  当前余额: 'Current balance',
  免费额度余额: 'Free credits',
  'Token 数据更新于': 'Tokens updated',
  '· 额度更新于': '· quota updated',
  '低于 {v0}% 时提醒你，其余时间保持安静。': "You'll be alerted below {v0}%; otherwise it stays quiet.",
  '额度提醒已关闭。': 'Quota alerts are off.',
  调整提醒: 'Alert settings',
  累计汇总: 'All-time total',
  今日: 'Today',
  '近 7 天': 'Last 7 days',
  本账期: 'This period',
  累计: 'Total',
  '5 小时窗口': '5-hour window',
  每周窗口: 'Weekly window',
  每周: 'Weekly',
  '5 小时': '5 hours',
  费用: 'Cost',
  请求数: 'Requests',
  成功率: 'Success rate',
  用量: 'usage',

  // Toasts and dialogs
  '诊断信息已保存。': 'Diagnostics saved.',
  '仍无法读取本机账户列表，已有加密文件未被覆盖。':
    'The account list still cannot be read; the encrypted file was left as it is.',
  '已重新读取本机账户列表。': 'The account list was read again.',
  '本机连接已保存。': 'Connection saved.',
  '本机连接已保存，可在总览查看账户数据。': 'Connection saved. See the account on the overview.',
  '估算单价已保存。': 'Price saved.',
  '已导出 {v0} 条用量明细': 'Exported {v0} usage records',
  '（只含最近 100,000 条）': ' (the latest 100,000 only)',
  '；部分来源未同步，只含可读取的记录': '; some sources were not synced, only readable records included',
  已更新: 'Updated',
  '账户关联已更新。': 'Account links updated.',
  关闭提示: 'Dismiss',
  移除本机连接: 'Remove connection',
  额度与账期口径: 'Quotas and billing periods',
  关于用量助手: 'About',
  关闭说明: 'Close',
  '这会删除本机保存的密钥、用量快照和账户采样历史，并停止自动查询。其他本机连接不受影响，不会注销平台账户。':
    'This deletes the saved key, usage snapshots and sampling history on this computer and stops queries. Other connections are not affected, and your platform account is not signed out.',
  '本机连接已移除。': 'Connection removed.',
  移除连接: 'Remove',
  '下面是将要保存的全部内容：版本、系统、设置、各账户与工具来源的状态，以及最近 500 行本机日志。不含密钥、账户名称、文件路径或对话内容。':
    'Everything below will be saved: version, system, settings, the status of each account and tool source, and the last 500 log lines. No keys, account names, file paths or conversation content.',
  诊断信息预览: 'Diagnostics preview',
  '保存为文件…': 'Save as file…',
  '套餐月额度、5 小时与每周窗口需要共同满足。即使短周期窗口有余量，月额度用尽也无法继续使用套餐额度；购买余额可按账户规则继续使用。':
    'Monthly credits, the 5-hour and the weekly window all apply together. With monthly credits used up the plan stops, even if short windows have quota left; purchased credits follow the account rules.',
  '月余额直接来自账户接口。账期额度与剩余百分比仅在同次同步的账期和月度消耗均有效时，按“余额＋已用”计算；不根据套餐名称猜测总额。':
    'The monthly balance comes straight from the account API. Period credits and the percentage are computed as balance + used only when the period and monthly spend from the same sync are valid; totals are never guessed from plan names.',
  '5 小时和每周窗口从首次使用开始计时。接口明确返回尚未开始的窗口时，显示“未启用”；字段缺失时显示“重置时间暂未返回”。剩余不足 0.5% 但未用尽时显示“':
    'The 5-hour and weekly windows start with the first use. A window the API reports as not started reads “Not started”; a missing field reads “Reset time not returned”. Less than 0.5% left but not exhausted reads “',
  '”，不写成 0%。': '”, never 0%.',
  '汇总接口若未能确认账期范围，会标为“累计汇总”，不会当作本账期用量。Token 数和费用余额分别统计。':
    'When the summary API cannot confirm the billing period it is labelled “All-time total”, never as this period. Tokens and credits are counted separately.',
  '购买额度：': 'Purchased credits: ',
  '· 免费额度：': '· Free credits: ',
  'Token 用量助手 v': 'Token Usage Assistant v',
  '· 独立桌面工具，非任何平台官方客户端。': '· an independent desktop tool, not an official client of any platform.',
  '查询已连接平台的账户额度或余额，并读取 Zcode、Codex 用量元数据及 Harness、Claude Code 本地组件的专用用量记录。不发起模型请求，不读取提示词或补全内容。':
    'It queries the quota or balance of connected platforms and reads usage metadata of local coding tools. It never calls a model and never reads prompts or completions.',
  密钥使用: 'Keys are stored on this computer with',
  'macOS 钥匙串': 'the macOS Keychain',
  'Windows 系统加密': 'Windows encryption',
  '保存在本机。账户数据为账户或组织汇总。工具分析独立统计模型、项目、会话与已报告用量（包括失败或取消时明确返回的用量），不能与账户总量相加。':
    '. Account data are account or organization totals. Tool analytics count models, projects, sessions and reported usage (including usage reported by failed or cancelled requests) separately and are never added to account totals.',
  '上游账户接口可能变化，缺失字段会显示“—”，网络错误保留上次数据。':
    'Upstream APIs may change; missing fields show “—”, and network errors keep the last data.',

  // Widget
  用量悬浮窗: 'Usage widget',
  刷新悬浮窗数据: 'Refresh',
  取消固定以拖动: 'Unpin to drag',
  固定位置: 'Pin position',
  关闭悬浮窗: 'Close widget',
  月度套餐余额: 'Monthly credits',
  '账期至 {v0}': 'Period ends {v0}',
  账期至: 'Period ends',
  账期待同步: 'Period not synced',
  '{v0}剩余': '{v0} left',
  悬浮窗展开数据: 'More data',
  '正在同步…': 'Syncing…',
  '额度更新 {v0}': 'Quota updated {v0}',
  额度更新: 'Quota updated',
  收起: 'Collapse',
  展开全部账户: 'All accounts',
  收起数据: 'Less',
  展开数据: 'More',
  详细面板: 'Open app',
  '另 {v0} 个账户{v1}': '{v0} more accounts{v1}',
  '，其中': ', ',

  // Footer
  正在同步: 'Syncing',
  '上次成功 {v0}': 'Last success {v0}',
  等待连接: 'Waiting for a connection',
  '{v0} 秒后刷新': 'Refresh in {v0} s',
  '每 {v0} 秒刷新': 'Refreshes every {v0} s',
  打开官方平台: 'Open official site',
  尚未同步: 'Not synced yet',
  暂无数据: 'No data',

  // All accounts / glance
  无重置窗口: 'No reset window',
  上次的值: 'Last value',
  '刷新未成功，显示': 'Refresh failed; showing the value from',
  的值: '',
  个需注意: 'need attention',
  暂无告警: 'no alerts',
  全部账户: 'All accounts',
  '/ 全部账户': '',
  '个账户 ·': 'accounts ·',
  '· 快用完的在前，点选查看详情': '· running low first; click for details',
  最紧: 'Tightest',
  快用完的在前: 'running low first',
  余额: 'balance',

  // Platform dashboards
  暂不可获取: 'Unavailable',
  未包含: 'Not included',
  当前套餐不含此额度: 'Not part of this plan',
  此模型未包含在当前套餐中: 'This model is not in the current plan',
  '这把 Key 未设花费上限': 'This key has no spend limit',
  平台明确返回不设此窗口限制: 'The platform reports no limit for this window',
  '/ 上限': '/ limit',
  '平台提供百分比，未提供可核对的总量': 'The platform gives a percentage, not a total that can be checked',
  此窗口额度暂不可获取: 'This window is unavailable',
  'CURRENT ACCOUNT / 当前账户': 'CURRENT ACCOUNT',
  切换监测账户: 'Switch account',
  '· 需要重新连接': '· reconnect needed',
  '· 连接中断': '· connection lost',
  尚未添加账户: 'No accounts yet',
  已保存: 'Saved',
  '个账户 · 独立刷新与提醒': 'accounts · refreshed and alerted separately',
  选择平台后在本机连接: 'Choose a platform to connect',
  管理连接: 'Manage connections',
  未设上限: 'No limit',
  'Key 用量与上限': 'Key usage and limit',
  套餐额度: 'Plan quota',
  '当前显示上次成功数据。': 'Showing the last successful data.',
  '/ Key 上限与预算': '',
  '/ 套餐额度': '',
  '这把 Key 的上限 · 不是账户余额 ·': "This key's limit · not the account balance ·",
  '各窗口分别计算 ·': 'Each window counted on its own ·',
  预算未返回: 'Budgets not returned',
  个预算: 'budgets',
  没有预算: 'No budgets',
  个额度窗口: 'quota windows',
  套餐权益: 'Plan benefits',
  上限: 'Limit',
  '剩余百分比含平台加赠倍率 ×': 'The percentage left includes the platform bonus ×',
  '；已用比例按基础额度显示。': '; the used share is based on the base quota.',
  '正在读取套餐额度…': 'Reading plan quota…',
  '暂时没有可展示的额度，连接成功后在这里显示。': 'No quota to show yet; it appears here once connected.',
  '额度观察时间：': 'Observed: ',
  等待首条数据: 'Waiting for the first data',
  '· 最近观察值，尚未确认当前额度': '· last observed, current quota not confirmed',
  '只有这把 Key 的上限与花费，没有 Token 明细': "Only this key's limit and spend, no token details",
  '上限、预算与花费来自 OpenRouter 官方接口，只针对这把 Key；Token 明细不在此接口中。工具分析是独立来源，与这里不相加。':
    "Limit, budgets and spend come from OpenRouter's official API for this key only; token details are not in it. Tool analytics are a separate source and are not added here.",
  '只有套餐额度，没有 Token 明细与费用': 'Plan quota only, no token details or cost',
  '此连接只有套餐额度，没有 Token 或账单汇总': 'This connection has plan quota only, no token or billing totals',
  '浏览器示例数据；额度与本机工具明细分别展示。':
    'Sample data in the browser; quotas and local tool records are shown separately.',
  '额度来自官方接口；Token 与实际费用不在此接口中。工具分析是独立来源。':
    'Quota comes from the official API; tokens and actual cost are not in it. Tool analytics are a separate source.',
  '/ 已报告花费': '',
  'USD · 不是账单': 'USD · not a bill',
  已报告花费: 'reported spend',
  '另有自带 Key（BYOK）的用量累计': 'Bring-your-own-key (BYOK) usage of',
  'USD，不计入以上花费。': 'USD is not included above.',
  'UTC 当天': 'UTC day',
  本周: 'This week',
  'UTC 周一起': 'UTC week from Monday',
  本月: 'This month',
  'UTC 当月': 'UTC month',
  '这把 Key 创建以来': 'Since this key was created',
  '最近观察值 · 等待新数据': 'Last observed · waiting for new data',
  全部额度窗口: 'All quota windows',
  优先显示剩余较低的窗口: 'Lowest windows first',
  等待额度同步: 'Waiting for quota sync',
  展开查看全部: 'Expand to see all',
  个窗口: 'windows',
  已实测: 'Live-tested',
  用真实账户只读验证过: 'Verified read-only with a real account',
  样例验证: 'Sample-tested',
  '只用接口样例测试过，还没用真实账户试过': 'Tested only with API samples, not yet with a real account',
  实验: 'Experimental',
  实验性支持: 'Experimental support',

  // Claude Code connection
  '未接入 · 只采集启动脚本打开的会话': 'Not connected · only sessions started with the launcher',
  接入所有会话: 'Connect all sessions',
  '已接入 Claude Code 设置': 'Connected to Claude Code settings',
  还原: 'Restore',
  '状态栏已被改动 · 未接入': 'Status line changed · not connected',
  重新接入: 'Connect again',
  '设置文件看不懂 · 未修改': 'Settings file not understood · unchanged',
  '已有自定义状态栏 · 暂不接入': 'Custom status line present · not connected',
  '经你确认后，把助手的状态栏组件写进 {v0}，之后在终端里打开的会话都会采集套餐额度；修改前先备份，可随时还原。':
    "After you confirm, the assistant's status-line helper is written into {v0}, so sessions opened in a terminal collect plan quota; the file is backed up first and can be restored any time.",
  'Claude 桌面版会话': 'Claude desktop sessions',
  已安装额度同步模组: 'Quota-sync mod installed',
  未安装额度同步模组: 'Quota-sync mod not installed',
  无法确认是否已安装额度同步模组: 'Cannot tell whether the quota-sync mod is installed',
  '新打开的桌面版会话会把官方实时额度交给助手，额度每变 1 个点同步一次。':
    'Desktop sessions opened from now on hand their official live quota to the assistant, at every whole point it moves.',
  '桌面版不运行状态栏命令。在终端运行一次下面的命令安装额度同步模组，之后新打开的桌面版会话会把官方实时额度交给助手：':
    'The desktop app runs no status-line command. Run this once in a terminal to install the quota-sync mod; desktop sessions opened afterwards hand their official live quota to the assistant:',
  '新打开的终端会话会自动采集套餐额度；逐请求的 Token 明细仍需用启动脚本打开。':
    'New terminal sessions collect plan quota automatically; per-request token details still need the launcher (or the session-log source).',
  'Claude Code 的状态栏已经不是助手的组件（可能被你或别的工具改过），助手没有再动它。':
    "Claude Code's status line is no longer the assistant's helper (changed by you or another tool); the assistant left it alone.",
  '{v0} 不是有效的 JSON 对象，助手不会修改它。': '{v0} is not a valid JSON object; the assistant will not change it.',
  'Windows 上暂不支持和你自己的状态栏并存；可以继续用启动脚本打开 Claude Code。':
    'On Windows the helper cannot run alongside your own status line yet; keep using the launcher.',
  '所有 Claude Code 会话': 'All Claude Code sessions',
  '· 原状态栏一起显示': '· shown with your original status line',
  本机连接状态: 'Local connection status',
  工具明细: 'Tool details',

  // Connection form
  正在验证连接: 'Verifying',
  连接并生成采集配置: 'Connect and create the collector',
  连接所选配置: 'Connect the selected profile',
  '连接本机 Codex': 'Connect local Codex',
  连接并继续: 'Connect and continue',
  验证并更新连接: 'Verify and update',
  验证并添加账户: 'Verify and add account',
  账户备注: 'Label',
  '可选，方便区分多个连接': 'Optional, to tell connections apart',
  '自动识别本机的 Codex 配置': 'Finds the local Codex profile',
  '通过官方客户端读取当前登录订阅。有多个配置时可选择，也可手动指定目录。套餐额度与工具明细分别显示状态。':
    'Reads the signed-in subscription through the official client. Choose a profile if there are several, or pick a folder. Plan quota and tool details have their own status.',
  连接后用生成的: 'After connecting, use the generated',
  '启动 Claude Code': 'to start Claude Code',
  '在项目目录运行。连接时生成本地启动配置和数据源；助手运行时采集，原 Claude 配置文件保留。需要 Claude Code 2.1.251 或更高版本。':
    'in your project folder. Connecting creates a local launch configuration and data source; collection runs while the assistant runs, and your Claude configuration is kept. Requires Claude Code 2.1.251 or later.',
  '在本机粘贴官方 API Key': 'Paste the official API key on this computer',
  在本机粘贴套餐密钥: 'Paste the plan key on this computer',
  '组织 ID': 'Organization ID',
  可选: 'Optional',
  '选择 Codex 配置': 'Choose a Codex profile',
  '确认所选位置后读取登录状态；配置位置不代表已登录账户。':
    'The sign-in state is read after you confirm the location; a profile location is not a signed-in account.',
  手动选择目录: 'Choose a folder',
  换一个: 'Change',
  '不需要填写 Key：通过本机官方 Codex 客户端读取订阅额度，助手不保存它的登录凭据。':
    'No key needed: the subscription quota is read through the local official Codex client; its sign-in credentials are never stored.',
  '不需要填写 Key：由 Claude Code 把额度和用量报告给本机组件，助手不读取 Claude 的登录凭据。':
    'No key needed: Claude Code reports quota and usage to a local component; Claude sign-in credentials are never read.',
  '{v0}只加密保存在这台电脑（{v1}），只发给 {v2} 自己的接口，不写进日志。':
    'The {v0} is stored only on this computer, encrypted ({v1}), sent only to {v2} itself, and never logged.',
  密钥: 'key',
  '只做官方只读查询：不调用模型、不消耗额度、不修改账户。':
    'Official read-only queries only: no model calls, no quota used, no account changes.',
  '当前连接 ·': 'Current connection ·',
  添加官方套餐或按量账户: 'Add a plan or pay-as-you-go account',
  连接操作: 'Connection',
  添加新连接: 'Add connection',
  更新当前连接: 'Update this connection',
  平台: 'Platform',
  选择平台: 'Choose a platform',
  地区: 'Region',
  选择地区: 'Choose a region',
  凭据使用: 'Credentials are stored with',
  '保存在本机，仅用于官方只读查询。': 'on this computer and used only for official read-only queries.',
  移除当前连接: 'Remove this connection',
  请选择: 'Choose',

  // Balance dashboards
  人民币: 'CNY',
  美元: 'USD',
  'Kimi 开放平台': 'Kimi Open Platform',
  硅基流动: 'SiliconFlow',
  阶跃星辰: 'StepFun',
  '可用余额已用完，暂不能调用 API': 'The available balance is used up; API calls are not possible now',
  '当前余额不可用于 API 调用': 'The balance cannot be used for API calls now',
  '· 官方按量账户': '· pay-as-you-go account',
  账户余额: 'Account balance',
  '当前显示上次成功的余额，不能代表实时金额。': 'Showing the last successful balance, not a live amount.',
  '/ 账户余额': '',
  '{v0}：{v1}': '{v0}: {v1}',
  上次返回: 'Last reported',
  官方返回: 'Official',
  '有可供 API 调用的余额': 'balance available for API calls',
  连接后查询官方账户余额: 'The official balance is queried after connecting',
  '· 各币种分别显示': '· each currency on its own',
  上次可用余额: 'Last available balance',
  可用余额: 'Available balance',
  '后付费账户：用量事后结算，余额为 0 也可以继续调用。':
    'Postpaid account: usage is settled afterwards, so calls work with a zero balance.',
  总可用余额: 'Total available balance',
  赠金余额: 'Granted balance',
  充值余额: 'Topped-up balance',
  '总余额包含赠金与充值余额，三项不重复相加。':
    'The total includes the granted and topped-up balances; they are not added again.',
  '正在查询余额…': 'Querying the balance…',
  '官方尚未返回币种余额条目，金额保持未知。': 'No currency entries returned yet; the amount stays unknown.',
  '暂无可展示的余额，请先连接账户。': 'No balance to show; connect an account first.',
  '余额查询时间：': 'Queried: ',
  尚未成功查询: 'Not queried successfully yet',
  '· 上次数据': '· last data',
  余额变化不等于消费: 'Balance changes are not spending',
  '可能包含充值和代金券。': 'It may include top-ups and vouchers.',
  '可能包含充值和赠金。': 'It may include top-ups and grants.',
  '缺失金额显示“—”，不默认换汇。': 'Missing amounts show “—”; nothing is converted.',
  '工具 Token 与估算费用': 'Tool tokens and estimated cost',
  本机工具独立统计: 'Local tools are counted separately',
  '本机工具独立统计，费用为估算': 'Local tools are counted separately; cost is an estimate',
  '可按人工确认的计费账户关联范围查看。费用来自已配置的模型单价，不是 {v0} 官方账单。':
    'Can be viewed by the billing links you confirmed. Cost comes from the model prices you entered, not from a {v0} bill.',
  查看工具分析: 'Tool analytics',
  只查询余额: 'Balance only',
  '不提供完整历史账单、Token 汇总或套餐额度百分比。同一账户的不同 Key 可能共享余额，各连接不相加。':
    'No billing history, token totals or plan percentages. Keys of the same account may share a balance; connections are not added up.',
  低于提醒金额: 'Below reminder',
  欠费: 'In arrears',
  '现金余额为负，可用余额只计代金券。': 'The cash balance is negative; the available balance counts vouchers only.',
  '可用余额 = 现金余额 + 代金券余额': 'Available = cash + vouchers',
  '代金券余额 {v0} {v1}；现金余额 {v2} {v3}{v4}。三项不重复相加。':
    'Vouchers {v0} {v1}; cash {v2} {v3}{v4}. Not added again.',
  '（欠费）': ' (in arrears)',
  按量余额: 'Pay-as-you-go balance',
  '· 上次余额': '· last balance',
  '· 欠费': '· in arrears',
  代金券: 'Vouchers',
  现金: 'Cash',
  赠金: 'Granted',
  充值: 'Topped up',
  余额金额暂未返回: 'Balance not returned yet',
  '不同币种分别显示 · 余额不等于消费': 'Each currency on its own · balance is not spending',
  '查询时间：': 'Queried: ',
  尚未查询: 'Not queried yet',
  '赠金与充值两项的含义官方文档没有写明，按官方示例（赠金 + 充值 = 总余额）推断。':
    'The official docs do not explain the granted and topped-up amounts; their meaning is inferred from the official example (granted + topped up = total).',

  // Provider status
  刚刚查询: 'checked just now',
  '{v0} 分钟前查询': 'checked {v0} min ago',
  '{v0} 小时前查询': 'checked {v0} h ago',
  '官方状态：': 'status:',
  '（最近一次没取到）': ' (last check failed)',
  '暂时取不到（不影响额度查询）': 'unavailable right now (quota queries unaffected)',
  状态页: 'Status page',
  运行正常: 'Operational',
  部分服务降级: 'Partially degraded',
  较大范围故障: 'Major outage',
  严重故障: 'Critical outage',
  维护中: 'Maintenance',

  // Panel
  刚刚更新: 'updated just now',
  分钟前更新: 'min ago',
  小时前更新: 'h ago',
  天前更新: 'd ago',
  节奏: 'Pace',
  '还没有连接账户。': 'No account connected yet.',
  '打开主窗口连接 ›': 'Connect in the main window ›',
  平台标记为当前不可用于调用: 'Marked unavailable for calls by the platform',
  '可用于调用 · 无重置窗口': 'Available for calls · no reset window',
  '可用状态未返回 · 无重置窗口': 'Availability not returned · no reset window',
  额度数据暂缺: 'Quota data unavailable',
  还有: '',
  '个窗口，在主窗口查看': 'more windows in the main window',
  切换面板中查看的账户: 'Account shown in the panel',
  '官方用量页 ›': 'Official usage page ›',
  '主窗口 ›': 'Main window ›',

  // Onboarding
  开始使用: 'Get started',
  '三步连好账户，之后在': 'Connect in three steps, then see everything in the',
  '和悬浮窗里一眼看全。': 'and the widget at a glance.',
  '跳过，稍后在设置里连接': 'Skip, connect later in settings',
  '已连接 {v0} · {v1}': 'Connected {v0} · {v1}',
  '已添加 {v0}': 'Added {v0}',
  首次使用向导: 'First-run guide',
  '选一个你在用的平台。之后可以在「账户与设置」里继续添加，最多 20 个账户。':
    'Choose a platform you use. You can add more under Accounts & settings later, up to 20 accounts.',
  的站点: 'site',
  选择站点: 'Choose a site',
  '只用本机工具，先不连平台': 'Local tools only, no platform for now',
  下一步: 'Next',
  '还想看本机编程工具的 Token 用量？选你用的工具（只读用量元数据，不读对话内容）。这些统计与平台额度分开，不相加。':
    'Want token usage of your local coding tools too? Pick the ones you use (usage metadata only, never conversations). These are counted apart from platform quota.',
  已添加: 'Added',
  在: 'At',
  '找到用量数据，添加时会打开这个位置': 'usage data was found; adding opens this location',
  本机已找到: 'Found at',
  正在添加: 'Adding',
  再添加一个: 'Add another',
  添加: 'Add',
  返回选择平台: 'Back to platforms',
  完成: 'Done',
  把托盘图标固定到任务栏: 'Keep the tray icon on the taskbar',
  'Windows 可能把新图标收在任务栏的「^」里。想一直显示：右键任务栏 → 任务栏设置 → 其他系统托盘图标，打开「Token 用量助手」（Windows 10 为「选择哪些图标显示在任务栏上」）。':
    'Windows may hide new icons behind “^”. To keep it visible: right-click the taskbar → Taskbar settings → Other system tray icons → turn on “Token 用量助手” (Windows 10: “Select which icons appear on the taskbar”).',
  '托盘图标的刻度环是剩余最少的账户窗口；左键打开用量面板，悬停看各账户的数值。只给说明，不改系统设置。':
    'The ring shows the account window with the least left; left-click for the usage panel, hover for each account. Instructions only; system settings are not changed.',
  '只在没有任何账户和工具来源时出现；点「跳过」后不再自动弹出。已有数据的用户升级后不会看到。':
    'Shown only without any account or tool source; after “Skip” it does not open by itself again.',
  '/ 高级': '',
  '计费账户归组 · 工具记录关联': 'Billing groups · tool record links',
  项待重新确认: 'to confirm again',
  展开: 'Expand',
  '只有要把本机工具的记录对到某个计费账户、或要把同一账户的多把 Key 归成一组时才需要。默认收起，已有的归组与关联照常生效。':
    'Needed only to match local tool records to a billing account, or to group several keys of one account. Existing groups and links keep working while this is collapsed.',
  收起说明: 'Hide details',
  展开说明: 'Show details',
  '选择 Codex 配置目录（通常是 ~/.codex）': 'Choose the Codex folder (usually ~/.codex)',
  '连接 Claude 订阅时自动添加；也可选择已导出的 usage.jsonl':
    'Added when you connect Claude; or choose an exported usage.jsonl',
  '选择 Claude Code 目录（通常是 ~/.claude），只读会话日志里每次回复的用量':
    'Choose the Claude Code folder (usually ~/.claude); reads usage of each reply in the session logs',
  '选择 opencode.db，只读用量元数据': 'Choose opencode.db; usage metadata only',
  '选择 Zcode 的用量数据库，只读用量元数据': "Choose Zcode's usage database; usage metadata only",
  '先在 Harness 里启用用量导出插件，再选择导出的 usage.jsonl':
    'Enable the usage export plugin in Harness, then choose its usage.jsonl',
  '选择 Gemini CLI 目录（通常是 ~/.gemini），只读会话里的用量计数':
    'Choose the Gemini CLI folder (usually ~/.gemini); usage counts only',
  '选择 Kimi Code 目录（通常是 ~/.kimi-code），只读每次调用的用量记录':
    'Choose the Kimi Code folder (usually ~/.kimi-code); usage of each call only',
  '选择 Qwen Code 目录（通常是 ~/.qwen），只读会话里的用量计数':
    'Choose the Qwen Code folder (usually ~/.qwen); usage counts only',
  '选择 Cline 数据目录（通常是 ~/.cline/data），只读每轮对话的用量':
    'Choose the Cline data folder (usually ~/.cline/data); usage of each turn',
  '选择 Kilo Code 的 kilo.db，只读用量元数据': "Choose Kilo Code's kilo.db; usage metadata only",
  '选择 Goose 的 sessions.db，只读每个会话的累计用量': "Choose Goose's sessions.db; each session's total usage",
  '选择项目里的 .crush/crush.db，只读每个会话的累计用量':
    "Choose a project's .crush/crush.db; each session's total usage",

  // Overview pieces from the analytics page
  统计时间范围: 'Period',
  连接账户以确认账期: 'Connect an account to confirm the billing period',
  请求成功率: 'Success rate',
  失败请求: 'Failed requests',
  '平均 Token / 请求': 'Avg tokens / request',
  '平均费用 / 请求': 'Avg cost / request',
  更多分析: 'More analytics',
  演示套餐: 'Demo plan',
  演示账户: 'Demo account',
  示例: 'sample',
  示例账户: 'sample account',
  订阅: 'subscription',
  官方按量: 'pay-as-you-go',

  // Tool sources
  'Claude Code 会话日志': 'Claude Code session logs',
  尚未成功同步: 'Not synced yet',
  '格式 v': 'format v',
  数据源名称: 'Source name',
  保存名称: 'Save name',
  尚未选择文件: 'No file chosen',
  '最近成功 ·': 'Last success ·',
  '已观察记录 ·': 'Observed records ·',
  发现于: 'Noticed',
  '，通常是工具升级。核心字段齐全时照常统计；如果读不到数据，请导出诊断信息反馈（只含字段名，不含任何内容）。':
    ', usually after a tool update. With the core fields present it is counted as usual; if nothing can be read, please export diagnostics and report it (field names only, no content).',
  启用此数据源: 'Enable this source',
  更换位置: 'Change location',
  同步: 'Sync',
  移除数据源: 'Remove source',
  移除: 'Remove',
  '操作未完成，请检查数据源后重试。': 'Something went wrong. Check the source and try again.',
  '操作未完成，请检查文件位置及访问权限后重试。':
    'Something went wrong. Check the file location and permissions and try again.',
  工具数据源: 'Tool sources',
  '分别连接本机工具的用量记录。平台账户的切换不会改变记录归属。':
    'Connect the usage records of local tools. Switching platform accounts does not change which account records belong to.',
  添加工具类型: 'Tool type',
  '选择 opencode.db · 只读用量元数据': 'Choose opencode.db · usage metadata only',
  '选择本机 Codex 配置目录（包含 sessions）': 'Choose the local Codex folder (with sessions)',
  '选择本地组件导出的 usage.jsonl': "Choose the local component's usage.jsonl",
  '选择 Claude Code 目录 · 只读每次回复的用量，不需要启动脚本':
    'Choose the Claude Code folder · usage of each reply, no launcher needed',
  '只读 SQLite 用量元数据': 'Read-only SQLite usage metadata',
  '统计插件导出的专用 JSONL 文件': 'The JSONL file exported by the usage plugin',
  '选择 Gemini CLI 目录 · 只读会话用量计数': 'Choose the Gemini CLI folder · usage counts only',
  '选择 Kimi Code 目录 · 只读每次调用的用量记录': 'Choose the Kimi Code folder · usage of each call',
  '选择 Qwen Code 目录 · 只读会话用量计数': 'Choose the Qwen Code folder · usage counts only',
  '选择 Cline 数据目录 · 只读每轮对话的用量': 'Choose the Cline data folder · usage of each turn',
  '选择 kilo.db · 只读用量元数据': 'Choose kilo.db · usage metadata only',
  '选择 sessions.db · 只读会话级汇总': 'Choose sessions.db · session totals',
  '选择项目里的 .crush/crush.db · 只读会话级汇总，每个项目添加一次':
    "Choose a project's .crush/crush.db · session totals, once per project",
  名称: 'Name',
  选择目录并添加: 'Choose folder and add',
  选择文件并添加: 'Choose file and add',
  '选择 OpenCode 的 opencode.db；可在终端运行 opencode db path 查看位置。数据库只读连接，不需要填写 API Key。':
    "Choose OpenCode's opencode.db; run `opencode db path` in a terminal to find it. Opened read-only; no API key needed.",
  尚未添加工具数据源: 'No tool sources yet',
  '连接上方订阅账户可添加 Codex / Claude Code 来源，也可选择 OpenCode / Zcode 数据库或 Harness 用量导出。':
    'Connecting a subscription above adds Codex / Claude Code sources; you can also choose an OpenCode / Zcode database or a Harness export.',
  '只采集用量元数据，不采集对话正文': 'Usage metadata only, never conversations',
  '包括请求标识、时间、模型、项目、会话及 Token；不采集工具结果或凭据。':
    'Request ids, times, models, projects, sessions and tokens; never tool results or credentials.',
  '各工具的采集方式不同，移除来源不会改动原文件':
    "Each tool is read differently; removing a source never changes the tool's files",
  'Claude Code 从上方连接入口生成本地启动配置；Codex 读取 0.155.x 用量元数据。Harness 需要启用随附的本地统计插件，从启用后开始记录，不补采原始历史会话。OpenCode 选择 opencode.db，仅统计已保存的助手用量记录，不能据此核对完整请求成功率。移除数据源不会修改或删除工具原文件。':
    'Claude Code gets a local launch configuration from the connection above, or reads its session logs; Codex usage metadata comes from its rollout files. Harness needs the bundled usage plugin and records from then on. OpenCode counts saved assistant usage records in opencode.db and cannot confirm a full success rate. Removing a source never changes or deletes tool files.',
  来源重叠: 'Overlapping source',
  已同步: 'Synced',
  同步中: 'Syncing',
  找不到文件: 'File not found',
  格式暂不支持: 'Format not supported',
  数据需检查: 'Needs a check',
  同步失败: 'Sync failed',
  部分数据: 'Partial data',
  已停用: 'Disabled',
  已取消: 'Cancelled',
  同步超时: 'Sync timed out',

  // Platform catalog
  官方平台: 'Official platform',
  '使用订阅成员的 OpenCode API Key，查询 Go 三个周期的官方额度。Zen 余额、Black 套餐及续费日期尚不由此接口提供；本机 Token 在工具分析中查看。':
    "Uses a subscription member's OpenCode API key to read the official quota of Go's three periods. Zen balance, Black plans and renewal dates are not in this API; local tokens are in tool analytics.",
  '只用官方接口样例测试过，未用真实账户核对':
    'Tested only with official API samples, not checked against a real account',
  'DeepSeek · 官方按量': 'DeepSeek · pay-as-you-go',
  '官方 API 平台': 'Official API platform',
  '填写 DeepSeek 官方 API Key，只读查询账户余额。各币种分别显示，余额变化不作为实际消费；Token 和费用估算在独立工具分析中查看。':
    'Enter your official DeepSeek API key to read the account balance. Each currency on its own; balance changes are not spending. Tokens and cost estimates are in tool analytics.',
  'Kimi 开放平台 · 按量余额': 'Kimi Open Platform · balance',
  '国内 · 人民币': 'China · CNY',
  '国际 · 美元': 'International · USD',
  '填写所选站点的 Kimi 开放平台 API Key（国内与国际的 Key 互不通用），只读查询可用余额。余额变化不作为实际消费。':
    'Enter a Kimi Open Platform API key for the chosen site (China and international keys are not interchangeable) to read the available balance. Balance changes are not spending.',
  'Kimi Code · 订阅': 'Kimi Code · subscription',
  '国内 · kimi.com': 'China · kimi.com',
  '国际 · kimi.ai': 'International · kimi.ai',
  '填写 Kimi Code 控制台里创建的 API Key（不是开放平台的 Key），查询 5 小时、每周与每月额度。非官方接口：Kimi 没有公开它的文档，格式变化时会显示「格式不兼容」。':
    'Enter an API key created in the Kimi Code console (not an Open Platform key) to read the 5-hour, weekly and monthly quota. Unofficial API: Kimi has not documented it; a format change shows “format not compatible”.',
  '非官方接口，只用第三方工具整理的样例测试过，未用真实账户核对':
    'Unofficial API, tested only with samples collected by third-party tools, not checked against a real account',
  '填写 OpenRouter 的普通 API Key，只读查询这把 Key 的花费上限、预算和已报告花费（USD）；不是账户余额，也不是账单。':
    "Enter a regular OpenRouter API key to read this key's spend limit, budgets and reported spend (USD); not the account balance and not a bill.",
  '硅基流动 · 按量余额': 'SiliconFlow · balance',
  '填写所选站点的硅基流动 API Key（国内与国际的 Key 互不通用），只读查询账户余额。赠送与充值两项的含义按官方示例推断。余额变化不作为实际消费。':
    'Enter a SiliconFlow API key for the chosen site (China and international keys are not interchangeable) to read the balance. The granted and topped-up parts are inferred from the official example. Balance changes are not spending.',
  '阶跃星辰 · 按量余额': 'StepFun · balance',
  '填写阶跃星辰开放平台的 API Key，只读查询按量账户的可用余额。Step Plan 套餐额度没有查询接口，这里不显示。余额变化不作为实际消费。':
    'Enter a StepFun Open Platform API key to read the available balance. Step Plan quota has no query API and is not shown. Balance changes are not spending.',
  'ZenMux · 订阅': 'ZenMux · subscription',
  '填写 ZenMux 控制台创建的 Management API Key（普通 API Key 不能查询），只读查询订阅的 5 小时与 7 天额度。':
    'Enter a Management API key created in the ZenMux console (regular keys cannot query) to read the 5-hour and 7-day subscription quota.',
  'ZenMux · 按量余额': 'ZenMux · balance',
  'ZenMux · 美元': 'ZenMux · USD',
  '填写 ZenMux 控制台创建的 Management API Key（普通 API Key 不能查询），只读查询按量账户的余额（美元）。余额变化不作为实际消费。':
    'Enter a Management API key created in the ZenMux console (regular keys cannot query) to read the pay-as-you-go balance (USD). Balance changes are not spending.',
  '本机 Codex 登录': 'Local Codex sign-in',
  '读取官方 Codex 客户端的 ChatGPT 订阅额度。请先在 Codex 中登录；无需填写 API Key。网页聊天额度不在本次接口范围。':
    'Reads the ChatGPT subscription quota through the official Codex client. Sign in to Codex first; no API key needed. Web chat limits are not covered.',
  'Windows 上用真实 ChatGPT Pro 账户只读查询过；Mac 未测':
    'Read-only tested with a real ChatGPT Pro account on Windows; not tested on Mac',
  本机统计组件: 'Local collector',
  '生成可选本地采集组件，接收 Claude Code 订阅窗口和用量事件。关闭工具后保留带时间戳的最近观察值，无需 API Key。':
    'Creates an optional local collector that receives Claude Code subscription windows and usage events. The last observation is kept with its time after the tool closes. No API key needed.',
  'Mac 上用真实账户确认 5 小时 / 每周额度能同步；未与官网核账':
    'Confirmed with a real account on Mac that 5-hour / weekly quota syncs; not reconciled with the website',
  '查询账户额度、账期与用量；组织 ID 可选。':
    'Reads account quota, billing period and usage; the organization ID is optional.',
  '用真实账户只读查看过额度（Windows 与 Mac）；未与官网逐项核账':
    'Quota read with a real account (Windows and Mac); not reconciled item by item with the website',
  '国内 · 智谱': 'China · Zhipu',
  '国际 · Z.ai': 'International · Z.ai',
  '使用所选站点的 Coding Plan Key。显示平台额度百分比和工具额度，额度单位不换算为 Token。':
    "Uses the chosen site's Coding Plan key. Shows quota percentages and tool quota; quota units are not converted to tokens.",
  国内站: 'China site',
  国际站: 'International site',
  '使用 Token / Coding Plan 专属 Key。各模型或共享池分别显示，不相加。':
    'Uses the Token / Coding Plan key. Each model or shared pool is shown on its own, never added.',
  '火山 Agent Plan': 'Volcengine Agent Plan',
  '国内 · 北京': 'China · Beijing',
  '个人版 Agent Plan；填写有 GetAFPUsage 查询权限的 Access Key ID 和 Secret Access Key。模型 API Key 不适用。':
    'Personal Agent Plan; enter an Access Key ID and Secret Access Key allowed to call GetAFPUsage. Model API keys do not work.',
  国内: 'China',
  国际: 'International',
  智谱: 'Zhipu',

  // Platform notes and local connection status
  'AFP 为平台积分，各时间窗口约束同一套餐，不能相加或换算为精确 Token。':
    'AFP are platform credits; all windows limit the same plan and cannot be added or converted to exact tokens.',
  '三个周期共同约束 Go 共享额度，不能相加': 'The three periods limit the shared Go quota together; never added',
  '按官方百分比显示，不换算为金额或 Token。若已在官方平台开启 Use balance，Go 用尽后仍可能使用 Zen 余额；本接口不返回余额及开关状态。':
    'Shown as the official percentages, never converted to money or tokens. With “Use balance” on, Zen balance may still be used after Go runs out; this API returns neither the balance nor the switch.',
  '各模型与通用额度池分别展示，不能相加；含加赠的百分比可能超过 100%。':
    'Each model and the shared pool are shown on their own, never added; with bonuses a percentage may exceed 100%.',
  '非官方接口：Kimi 没有公开这个用量接口的文档，格式变化时会显示「格式不兼容」':
    'Unofficial API: Kimi has not documented it; a format change shows “format not compatible”',
  '字段来自多个第三方工具的整理，只按平台给出的百分比显示，不换算为次数或 Token。「每月总额度」与 Kimi 的其他功能（对话、Agent 等）共用，和 5 小时、每周窗口同时约束，不能相加。':
    'Fields come from several third-party tools; only the percentages are shown, never converted to counts or tokens. The monthly total is shared with other Kimi features (chat, Agent…) and limits together with the 5-hour and weekly windows; never added.',
  '额度单位以平台返回为准；套餐共享窗口与 MCP 工具额度分别统计。':
    'Units are as the platform reports them; shared plan windows and MCP tool quota are counted separately.',
  '5 小时与 7 天窗口同时约束，任一用尽都会限速':
    'The 5-hour and 7-day windows apply together; either one running out slows you down',
  '额度按 Flow 计，这里只显示平台给出的使用比例和重置时间。每月额度没有实时用量，不作为窗口显示。查询使用 Management API Key，只调用只读查询接口。':
    'Quota is measured in Flow; only the reported share and reset time are shown. The monthly quota has no live usage and is not shown as a window. Queries use a Management API key and read-only endpoints.',
  'OpenRouter 返回的是这把 Key 的花费上限与已报告花费（USD），不是账户余额，也不是账单；同一账户的其他 Key 不在内，各连接不相加。花费不含自带 Key（BYOK）的用量。':
    "OpenRouter reports this key's spend limit and reported spend (USD): not the account balance and not a bill. Other keys of the account are not included and connections are never added. Spend excludes BYOK usage.",
  'OpenCode Go': 'OpenCode Go',
  'Claude 本机订阅观察': 'Claude local subscription',
  额度已同步: 'Quota synced',
  '订阅额度独立展示，不与本机 Token 相加。': 'Subscription quota is shown on its own, never added to local tokens.',
  工具明细已同步: 'Tool details synced',
  '仅覆盖本机已观察记录；计费账户关联需在设置中人工确认。':
    'Covers only records observed on this computer; billing links are confirmed manually in settings.',
  '工具明细已保存 · 待刷新': 'Tool details saved · refresh pending',
  工具明细已停用: 'Tool details disabled',
  工具明细待添加: 'Tool details not added',
  工具明细需要检查: 'Tool details need a check',
  '工具来源已添加 · 等待同步': 'Tool source added · waiting for sync',
  '当前是上次观察值，尚未确认实时额度。': 'Last observed value; live quota not confirmed.',
  '最近额度 · 等待更新': 'Recent quota · waiting for update',
  '未添加此配置位置的数据源；不影响独立读取订阅额度。':
    'No source for this profile yet; subscription quota is read regardless.',
  '登录已验证 · 额度暂未返回': 'Sign-in verified · quota not returned yet',
  等待首次用量记录: 'Waiting for the first usage record',
  '组件已就绪 · 等待首次额度': 'Collector ready · waiting for the first quota',
  '请在工具数据源中检查位置和支持版本。': 'Check the location and supported version under Tool sources.',
  '请检查客户端、网络和登录状态。': 'Check the client, network and sign-in.',
  '通过官方客户端读取订阅额度。': 'Subscription quota is read through the official client.',
  '采集端口已更换 · 需重开会话': 'Collector port changed · reopen sessions',
  采集组件暂不可用: 'Collector unavailable',
  额度同步失败: 'Quota sync failed',
  '官方接口未返回可展示的窗口，不将缺失值当作零。':
    'The official API returned no windows to show; missing values are not treated as zero.',
  '可在工具分析中刷新本机已保存的用量记录。': 'Refresh saved local usage in tool analytics.',
  '可在工具数据源中重新启用。': 'It can be enabled again under Tool sources.',
  '在工具分析中刷新；缺少日志时不推算 Token。': 'Refresh in tool analytics; tokens are not estimated without logs.',
  '使用采集启动配置运行 Claude Code，再在工具分析中刷新。':
    'Run Claude Code with the collector launch configuration, then refresh tool analytics.',

  // First-run steps and platform groups
  填写密钥: 'Enter key',
  '本机工具（可选）': 'Local tools (optional)',
  '订阅额度（本机登录，无需 Key）': 'Subscription quota (local sign-in, no key)',
  'Key 上限与花费': 'Key limit and spend',
  固定托盘图标: 'Pin the tray icon',
  连接本机登录: 'Connect local sign-in',

  // Analytics page
  未关联项目: 'No project',
  暂无可比数据: 'Nothing to compare',
  与上期持平: 'Same as the previous period',
  上期无记录: 'No records in the previous period',
  '{v0} {v1}% · 对比上一等长时段': '{v0} {v1}% · vs. the previous period of equal length',
  请求健康: 'Request health',
  已完成: 'Completed',
  失败: 'Failed',
  '进行中 / 其他': 'In progress / other',
  '· 估算': '· estimate',
  '成功率 = 已完成 /（已完成 + 失败）': 'Success rate = completed / (completed + failed)',
  '取消与进行中单列。平均值只统计已完成请求；上方用量总计包含失败、取消请求已报告的用量。':
    'Cancelled and in-progress requests are listed apart. Averages count completed requests only; the totals above include usage reported by failed and cancelled requests.',
  '成功率按接口返回的完成数 / 总请求数计算，字段缺失时不推算。':
    'Success rate = completed / total requests as reported by the API; not estimated when fields are missing.',
  估算费用: 'Estimated cost',
  实际费用: 'Actual cost',
  记录数: 'Records',
  今日消耗节奏: "Today's pace",
  用量趋势: 'Usage trend',
  趋势指标: 'Trend metric',
  记录: 'Records',
  '{v0} {v1} 趋势，精确数值可在下方展开查看': '{v0} {v1} trend; exact values can be expanded below',
  '币种不同，请按模型筛选查看费用趋势': 'Currencies differ; filter by model to see the cost trend',
  设置模型单价后可查看估算费用趋势: 'Set model prices to see the estimated cost trend',
  '尚无足够记录，采集后会在这里显示趋势': 'Not enough records yet; the trend appears here once collected',
  '账户采样增量 · 未采集区间留空，不补零': 'Account sample increments · gaps stay empty, never zero',
  '按记录时间归组 · 包含失败、取消时已报告的用量':
    'Grouped by record time · includes usage reported by failed and cancelled requests',
  查看数据: 'View data',
  时间: 'Time',
  '（估算）': ' (estimate)',
  '只统计连续采样的增量，可能小于接口总量':
    'Only increments between continuous samples; may be lower than the API total',
  '跨分组边界、离线和账期切换的间隔不分摊。首次采样：':
    'Intervals across bucket edges, offline time and period changes are not spread. First sample: ',
  当前窗口已达上限: 'This window is at its limit',
  '按当前速度，预计重置前不会触顶': 'At the current pace, no limit is reached before reset',
  '约 {v0}后触顶': 'Reaches the limit in about {v0}',
  '{v0} 小时 {v1} 分钟': '{v0} h {v1} min',
  该窗口的连续样本不足: 'Not enough continuous samples for this window',
  // T18.2: why a window gets no forecast (analytics-core.cjs outlook).
  '离重置还远，暂不推算': 'The reset is too far off to project from the recent pace',
  '用量变化太小，暂不推算': 'Too little change to project yet',
  账户消耗速度与预测: 'Account pace and forecast',
  'Token / 分钟': 'Tokens / min',
  '费用 / 小时': 'Cost / hour',
  条件估计: 'Conditional estimate',
  '重置时间 {v0}': 'Resets {v0}',
  等待有效重置时间: 'Waiting for a valid reset time',
  按最近: 'Based on the last',
  分钟的速度推算: 'minutes',
  '；购买额度仍有余额，窗口触顶后可能转用购买额度':
    '; purchased credits remain and may be used once a window is at its limit',
  '基于账户采样，假设消耗速度保持不变，最多推算到样本时长的 12 倍；不随上方时间筛选改变。':
    'Based on account samples, assuming the pace stays the same and projecting at most 12 times the sampled span; not affected by the period above.',
  '连接账户后开始积累采样，至少 10 分钟后提供预测。':
    'Samples start once an account is connected; a forecast needs at least 10 minutes.',
  额度从哪里扣: 'Where usage is charged',
  购买额度: 'Purchased credits',
  免费额度: 'Free credits',
  当前剩余: 'Left now',
  消耗: 'Spent',
  所选时段已使用: 'In the selected period',
  '购买额度。': 'purchased credits were used.',
  '余额是当前值，消耗是所选时段汇总': 'Balances are current; spend is the selected period',
  '购买额度不受套餐短周期窗口限制；窗口触顶不等于账户完全不可用。缺失的消耗字段显示“—”。':
    'Purchased credits are not limited by short plan windows; a window at its limit does not mean the account is unusable. Missing spend fields show “—”.',
  余额更新于: 'Balance updated',
  '· 消耗更新于': '· spend updated',
  缓存利用情况: 'Cache use',
  缓存读取命中率: 'Cache read hit rate',
  '缓存读取 Token / 有缓存字段的输入 Token': 'Cache read tokens / input tokens with cache fields',
  读取缓存估算节省: 'Estimated savings from cache reads',
  '相较同量普通输入，不含写入溢价': 'Compared with the same regular input, excluding write premiums',
  '· 已知部分': '· known part',
  '普通输入 {v0}，缓存读取 {v1}，缓存写入 {v2}': 'Regular input {v0}, cache read {v1}, cache write {v2}',
  普通输入: 'Regular input',
  缓存读取: 'Cache read',
  缓存写入: 'Cache write',
  缓存数据覆盖: 'Cache data coverage',
  已报告用量的: 'Of requests with reported usage,',
  '请求（': 'requests (',
  次缺少完整缓存字段: 'lack complete cache fields',
  '输入总量包含缓存读写，拆分后不会重复累计。':
    'Total input includes cache reads and writes; nothing is counted twice.',
  '当前筛选下没有完整缓存数据，不将缺失值当作零命中。':
    'No complete cache data for this filter; missing values are not treated as zero hits.',
  来源与覆盖范围: 'Sources and coverage',
  所选范围已覆盖: 'Selected period covered',
  部分覆盖: 'Partly covered',
  覆盖范围待确认: 'Coverage not confirmed',
  'Token 为已报告用量，费用为本机估算': 'Tokens are reported usage; cost is a local estimate',
  '包含失败、取消请求中明确返回的数值。费用按本机模型单价计算，缺失字段保持未知。':
    'Includes values reported by failed and cancelled requests. Cost uses your local model prices; missing fields stay unknown.',
  尚无可确认的时间范围: 'No confirmed time range yet',
  同步成功: 'Synced',
  等待可用数据: 'Waiting for data',
  '· 已达到读取上限': '· read limit reached',
  '· 完整覆盖': '· fully covered',
  '· 不保证覆盖全部请求': '· not guaranteed to cover every request',
  '会话按数据源隔离。仅按已确认的规则关联；切换总览账户不会改变记录归属。已关联':
    'Sessions are kept per source. Only confirmed rules link records; switching the overview account changes nothing. Linked:',
  '条，未关联或待确认': '; unlinked or pending:',
  '条。': '.',
  '{v0} 次请求未报告用量，不计为零 Token。': '{v0} requests reported no usage and are not counted as zero tokens.',
  '{v0} 已知 Token · {v1} 次缺少完整用量': '{v0} known tokens · {v1} without complete usage',
  暂无完整的可比时间范围: 'No complete period to compare',
  '{v0} · 输入与输出汇总': '{v0} · input and output',
  '尚无可估算费用，请设置模型单价': 'No estimated cost yet; set model prices',
  '{v0} 估算 · {v1}': '{v0} estimate · {v1}',
  '次未定价，显示已定价部分': 'unpriced; showing the priced part',
  不代表实际账单: 'Not an actual bill',
  '{v0} · 接口实际费用': '{v0} · actual cost from the API',
  '未能保存，请检查单价后重试。': 'Not saved. Check the prices and try again.',
  分析数据来源: 'Data source',
  账户统计: 'Account',
  工具分析: 'Tools',
  请选择具有有效账期的已确认计费账户: 'Choose a confirmed billing account with a valid billing period',
  更新中: 'Updating',
  刷新分析: 'Refresh',
  '导出 CSV': 'Export CSV',
  取消分析: 'Cancel',
  '本机工具用量 · 已报告用量口径': 'Local tool usage · reported usage',
  当前按量连接: 'Current pay-as-you-go connection',
  当前套餐连接: 'Current plan connection',
  'Command Code 账户 / 组织汇总': 'Command Code account / organization total',
  与账户总量独立: 'Separate from account totals',
  仅提供余额: 'Balance only',
  仅提供额度: 'Quota only',
  '更新于 {v0}': 'Updated {v0}',
  统计未提供: 'Not provided',
  等待数据: 'Waiting for data',
  全部已启用: 'All enabled',
  至少保留一个数据源: 'Keep at least one source',
  暂无启用的数据源: 'No enabled sources',
  工具计费账户: 'Billing account',
  '全部记录（独立统计）': 'All records (counted separately)',
  '未关联 / 待确认记录': 'Unlinked / pending records',
  人工确认的关联范围: 'Confirmed link scope',
  筛选模型: 'Filter by model',
  全部模型: 'All models',
  来源未标记: 'Source unlabelled',
  筛选项目: 'Filter by project',
  全部项目: 'All projects',
  会话: 'Session',
  清除会话筛选: 'Clear session filter',
  清除筛选: 'Clear filters',
  管理数据源: 'Manage sources',
  '记录超过单次读取上限，仅统计最近 100,000 条；请缩小时间范围。':
    'Over the read limit; only the latest 100,000 records are counted. Narrow the period.',
  '包含 Codex 已报告用量快照：记录数不等于请求次数。Codex 缺少请求终态，不参与成功率和已完成请求均值；缓存与推理子项不重复累加。':
    'Includes Codex usage snapshots: records are not requests. Codex has no request outcome, so it is left out of the success rate and averages; cache and reasoning parts are not added twice.',
  '包含 Goose / Crush 会话级汇总：每条是一个会话的累计用量，不是请求数；跨天的会话整段算在最后更新的那天，按日分布会有偏差。':
    "Includes Goose / Crush session totals: each record is a session's total, not a request; a session spanning days counts on its last update, so daily splits are approximate.",
  '正在整理用量数据…': 'Preparing usage data…',
  当前没有可用统计: 'No statistics available',
  管理工具数据源: 'Manage tool sources',
  分币种: 'per currency',
  '{v0} 次已报告用量 · {v1} 已完成': '{v0} with reported usage · {v1} completed',
  '{v0} 已完成': '{v0} completed',
  '{v0} 条记录有缓存字段': '{v0} records with cache fields',
  '{v0} 次失败 · 按接口计数': '{v0} failed · as reported by the API',
  分析内容: 'Sections',
  趋势概览: 'Trend',
  模型排行: 'Models',
  项目与会话: 'Projects & sessions',
  缓存分析: 'Cache',
  额度与预测: 'Quota & forecast',
  '沿用上方时间、模型和项目筛选，可继续查看排行及缓存构成。':
    'Uses the period, model and project filters above for rankings and cache details.',
  查看模型排行: 'View model ranking',
  账户汇总暂不提供模型明细: 'Account totals have no model breakdown',
  模型用量排行: 'Model ranking',
  模型排行排序: 'Sort models',
  '按 Token 排序': 'By tokens',
  按记录数排序: 'By records',
  按币种及估算费用排序: 'By currency and estimated cost',
  '模型 / 来源': 'Model / source',
  '已知 Token 占比': 'Share of known tokens',
  '估算费用 · 币种': 'Estimated cost · currency',
  单价: 'Price',
  次未定价: 'unpriced',
  编辑: 'Edit',
  设置单价: 'Set price',
  这个时间范围没有模型记录: 'No model records in this period',
  '费用按单价估算，币种之间不相加': 'Cost is estimated from prices; currencies are never added',
  '不同供应商的同名模型单独计价，币种之间不换算。未定价或缺少完整 Token 分类的请求不会记为免费。':
    'Models with the same name from different providers are priced separately; currencies are never converted. Unpriced requests or ones without a full token breakdown are never counted as free.',
  项目与会话来自本机工具记录: 'Projects and sessions come from local tool records',
  消耗用在了哪里: 'Where usage went',
  项目: 'Project',
  最近使用: 'Last used',
  '会话 {v0}': 'Session {v0}',
  当前筛选下没有记录: 'No records for this filter',
  '点击项目看会话，点击会话看趋势': 'Click a project for its sessions, a session for its trend',
  '只读取用量计数与项目目录，不读取对话正文。': 'Only usage counts and project folders are read, never conversations.',
  账户接口暂不提供缓存分类: 'The account API has no cache breakdown',
  额度扣费与触顶预测基于账户数据: 'Charging and limit forecasts are based on account data',
  查看账户额度: 'View account quota',
  '数据留在本机 · 工具用量、估算费用与平台额度、实际账单分别展示，不能相加':
    'Data stays on this computer · tool usage, estimated cost, platform quota and actual bills are shown apart and never added',
  '账户余额请在总览查看 · 余额变化不作为实际消费': 'See the balance on the overview · balance changes are not spending',
  '套餐额度请在总览查看 · 不根据额度比例推算 Token 或费用':
    'See plan quota on the overview · tokens and cost are never derived from quota shares',
  '历史趋势从助手开始采样时累计 · API 汇总与采样图的覆盖范围可能不同':
    'History starts when the assistant began sampling · API totals and the sampled chart may cover different ranges',
  设置估算单价: 'Set estimated prices',
  关闭单价设置: 'Close',
  '所选币种 / 百万 Token · 仅用于本机估算，不修改供应商价格。':
    'Selected currency per million tokens · for local estimates only; provider prices are not changed.',
  单价币种: 'Price currency',
  'USD · 美元': 'USD',
  'CNY · 人民币': 'CNY',
  输出: 'Output',
  '{v0}单价': '{v0} price',
  保存中: 'Saving',
  保存估算单价: 'Save prices',

  // Account links and coverage report
  未确认: 'Not confirmed',
  已移除连接: 'Removed connection',
  已移除来源: 'Removed source',
  计费账户与工具关联: 'Billing accounts and tool links',
  '先归组连接，再关联工具记录': 'Group connections first, then link tool records',
  '这里的选择不会修改原始日志；切换总览账户不会更改关联。':
    'Choices here never change original logs; switching the overview account does not change links.',
  '1. 计费账户归组': '1. Billing groups',
  连接待确认: 'Connection to confirm',
  '个连接 · 主查询：': 'connections · primary query:',
  '人工确认属于同一账户，仅采用主查询连接的数据，不累加共享额度。':
    'Confirmed as one account; only the primary connection is used and shared quota is never added up.',
  编辑归组: 'Edit group',
  移除归组: 'Remove group',
  计费账户名称: 'Billing account name',
  '例如：我的 Command Code 账户': 'e.g. My Command Code account',
  '属于此账户的连接（可多选）': 'Connections of this account (several allowed)',
  '请先在上方添加平台连接。': 'Add a platform connection above first.',
  平台数据采用哪个连接: 'Which connection provides platform data',
  主查询连接: 'Primary connection',
  确认同一计费账户: 'Confirm one billing account',
  '我确认所选连接属于同一计费账户。成员或密钥变化后，原关联需重新确认。':
    'I confirm these connections belong to one billing account. Member or key changes require confirming again.',
  保存归组: 'Save group',
  创建计费账户组: 'Create billing group',
  取消编辑: 'Cancel',
  '2. 工具记录关联': '2. Tool record links',
  已移除账户: 'Removed account',
  全部供应商: 'All providers',
  '≤ 记录时间': '≤ record time',
  '（持续生效）': ' (ongoing)',
  '· 人工关联': '· manual link',
  编辑关联: 'Edit link',
  移除关联: 'Remove link',
  关联工具数据源: 'Tool source',
  计费账户组: 'Billing group',
  关联计费账户: 'Billing account',
  '生效时间（本机时区）': 'Start (local time)',
  关联生效时间: 'Link start',
  '结束时间（留空则持续）': 'End (empty = ongoing)',
  关联结束时间: 'Link end',
  '供应商标识（可选，精确匹配）': 'Provider id (optional, exact match)',
  关联供应商: 'Provider',
  '留空包含全部；可在模型排行查看标识': 'Empty includes all; see ids in the model ranking',
  '模型名称（可选，精确匹配）': 'Model name (optional, exact match)',
  关联模型: 'Model',
  留空包含全部模型: 'Empty includes all models',
  确认工具记录归属: 'Confirm record ownership',
  '我确认该来源在此时间和筛选范围内的记录都属于所选账户。留空条件会包含全部供应商或模型，请按实际使用范围确认。':
    'I confirm all records of this source in this period and filter belong to the chosen account. Empty conditions include every provider or model; confirm only what you actually used.',
  保存关联: 'Save link',
  添加关联: 'Add link',
  新增关联从当前时间开始: 'New links start now',
  '要关联历史记录，请明确修改开始时间。文件替换、密钥变化、归组成员调整会要求重新确认；不能只凭模型名自动识别计费账户。':
    'To link past records, change the start time explicitly. Replaced files, key changes and group changes require confirming again; billing accounts are never inferred from model names.',
  计费账户: 'Billing account',
  '人工归组 · 采用一个主查询连接': 'Manual group · one primary connection',
  所选计费账户尚未提供有效账期: 'The selected billing account has no valid billing period yet',
  读取中: 'Reading',
  刷新报告: 'Refresh report',
  管理账户关联: 'Manage links',
  先建立计费账户关联: 'Set up a billing account link first',
  '手动确认同账户的连接和工具记录范围后，再查看覆盖范围。':
    'Confirm the connections and tool record scope of an account, then check coverage.',
  前往设置: 'Open settings',
  正在读取覆盖范围: 'Reading coverage',
  尚无报告: 'No report yet',
  '{v0} 个来源 · {v1} 处覆盖缺口': '{v0} sources · {v1} coverage gaps',
  '{v0} 个来源 · 未发现来源缺口': '{v0} sources · no gaps found',
  请选择报告范围: 'Choose a report range',
  '· 覆盖范围是本机观察到的范围，不是完整账单': '· coverage is what this computer observed, not a full bill',
  差值: 'Difference',
  误差率: 'Error rate',
  '暂不能计算差值：': 'No difference yet: ',
  工具来源覆盖: 'Tool source coverage',
  '所选范围内未发现此来源的缺口；仍不能证明覆盖了其他设备或工具。':
    'No gaps for this source in the range; other devices or tools are still not covered.',
  '尚无可用于当前范围的工具来源。': 'No tool sources for this range.',
  关联状态: 'Link status',
  已关联: 'Linked',
  未关联: 'Unlinked',
  有歧义: 'Ambiguous',
  已失效: 'Invalid',
  只有确认过的规则才会归入此账户: 'Only confirmed rules put records in this account',
  '数字是记录条数。有歧义或已失效的记录不归入任何账户。':
    'Numbers are records. Ambiguous or invalid records belong to no account.',
  至: 'to',
  持续生效: 'ongoing',
  人工确认: 'Confirmed manually',
  '平台数据 · 仅一个查询来源': 'Platform data · one query source',
  个连接共享此归组: 'connections share this group',
  未同步或上次数据: 'Not synced or last data',
  '平台 Token 汇总': 'Platform tokens',
  '平台返回费用 · USD': 'Platform cost · USD',
  '平台范围：': 'Platform range: ',
  '。未对齐所选范围时仅供参考。': '. For reference only when it does not match the selected range.',
  '可用余额 ·': 'Available balance ·',
  '此平台提供套餐额度；请在对应连接总览查看窗口。没有可直接核对的 Token 或实际账单。':
    'This platform provides plan quota; see its windows on the overview. There are no tokens or bills to check against.',
  '平台数据尚不可用。': 'Platform data not available yet.',
  '组内连接不相加，也不与右侧工具明细相加。': 'Connections in a group are not added, nor added to the tool details.',
  '工具记录 · 人工关联范围': 'Tool records · confirmed scope',
  '已知 Token': 'Known tokens',
  已关联记录: 'Linked records',
  缺少完整用量: 'Without complete usage',
  '费用仅按本机单价估算，不能冒充平台实际费用。':
    'Cost is only estimated from local prices and is not the platform cost.',
  '已知估算费用：': 'Known estimated cost: ',
  '· 仅已定价部分': '· priced part only',
  '工具同步时间：': 'Tools synced: ',
  '不同口径的数据不相加、不比较': 'Different measures are never added or compared',
  '余额、额度百分比、工具 Token 与估算费用口径不同。只有账户、区间、单位、口径、覆盖和新鲜度全部对齐时才显示差值。':
    'Balances, quota percentages, tool tokens and estimated cost are different measures. A difference is shown only when account, range, unit, measure, coverage and freshness all match.',

  '记录只代表已采集的用量，不能确认完整覆盖所选时段。':
    'Records show only collected usage and cannot confirm full coverage of the period.',
  '当前与上一等长时段均需完整覆盖，当前无法核对。':
    'Both this and the previous period need full coverage; they cannot be compared now.',

  '双方不是同一完整账户范围。': 'The two sides do not cover the same whole account.',
  '平台值为零，不计算误差率。': 'The platform value is zero; no error rate.',
  '数值缺失或无效。': 'Values are missing or invalid.',
  '数据未同步或存在延迟。': 'Data is not synced or delayed.',
  '未确认完整覆盖所选账户和时段。': 'Full coverage of the account and period is not confirmed.',
  '统计单位或口径不同。': 'Units or measures differ.',
  '统计起止时间未严格对齐。': 'The start and end times do not match exactly.',
  '缺少可比较的数据。': 'Nothing comparable.',
  '账户范围未对齐。': 'The account scopes do not match.',
  所选范围内没有归入此账户的记录: 'No records of this account in the range',
  '数据延迟，显示的是上次成功读取的结果': 'Delayed; showing the last successful read',
  '最后一行仍在写入，已跳过': 'The last line is still being written and was skipped',
  '本次未能读取，此来源没有计入': 'Not read this time; this source is not counted',
  '记录超过读取上限，较早的记录未读入': 'Over the read limit; older records were not read',
  不支持的时间范围: 'Unsupported period',

  // Tool source messages (desktop readers)
  '已保存的用量记录，不等于请求数': 'saved usage records, not requests',
  '本次仅读取最近 100000 条记录。': 'Only the latest 100,000 records were read this time.',
  'Claude Code 本机会话日志的用量': 'Usage from local Claude Code session logs',
  'Claude Code 目录已移动，请重新选择。': 'The Claude Code folder moved; choose it again.',
  'Claude 用量导出文件不存在。': 'The Claude usage export file does not exist.',
  'Cline 数据目录已移动，请重新选择。': 'The Cline data folder moved; choose it again.',
  'Cline 本机会话里每轮对话的用量': 'Usage of each turn in local Cline sessions',
  'Codex 本机用量快照，不等于请求次数': 'Local Codex usage snapshots, not requests',
  'Codex 配置目录已移动，请重新选择。': 'The Codex folder moved; choose it again.',
  'Gemini CLI 本机会话记录的用量': 'Usage from local Gemini CLI sessions',
  'Gemini CLI 目录已移动，请重新选择。': 'The Gemini CLI folder moved; choose it again.',
  'Harness 导出版本或格式不受支持，请按随附说明配置统计插件。':
    'This Harness export version or format is not supported; set up the usage plugin as described.',
  'Harness 记录暂时无法读取，请检查导出文件后重试。':
    'Harness records cannot be read right now; check the export file and retry.',
  'Kimi Code 本机会话里每次模型调用的用量': 'Usage of each model call in local Kimi Code sessions',
  'Kimi Code 目录已移动，请重新选择。': 'The Kimi Code folder moved; choose it again.',
  'Qwen Code 本机会话记录的用量': 'Usage from local Qwen Code sessions',
  'Qwen Code 目录已移动，请重新选择。': 'The Qwen Code folder moved; choose it again.',
  'SQLite 数据库': 'SQLite database',
  '与 Claude Code 启动脚本来源有无法逐条对应的记录，已暂停合并以免重复计算；可单独查看或停用其中一个来源。':
    'Some records cannot be matched one to one with the Claude Code launcher source, so merging is paused to avoid double counting; view them separately or turn one source off.',
  '与另一同类工具来源存在重叠记录，已暂停合并；可单独查看或移除副本。':
    'Records overlap with another source of the same tool; merging is paused. View it separately or remove the copy.',
  专用用量导出: 'Usage export',
  '分析已取消。': 'Analysis cancelled.',
  '分析超过 15 秒，已停止；可缩小范围或重新同步。':
    'The analysis took over 15 seconds and was stopped; narrow the range or sync again.',
  '分析进程已退出，请重试。': 'The analysis process exited; please retry.',
  只覆盖助手运行期间收到的用量事件: 'Only usage events received while the assistant runs',
  '存在格式不兼容的事件，已排除，采集有缺口。':
    'Some events had an incompatible format and were left out; collection has gaps.',
  '导出文件末尾尚未写完，将在下次同步继续读取。':
    'The end of the export is still being written; it is read on the next sync.',
  '工具数据源不存在。': 'The tool source does not exist.',
  '工具数据源配置无法读取，原文件已保留。恢复配置后重新启动。':
    'The tool source configuration cannot be read; the file was kept. Restore it and restart.',
  '工具来源选择已失效，请重新选择。': 'The tool source selection is no longer valid; choose again.',
  '工具记录尚未关联到明确账期，本账期范围不可用。':
    'Tool records are not linked to a billing period, so “This period” is unavailable.',
  '所选工具暂时没有可读取的用量记录，请查看各来源的同步状态。':
    'The selected tools have no readable usage yet; check each source’s sync status.',
  '所选文件来自另一套 Harness 安装，请添加为新来源。':
    'This file comes from another Harness installation; add it as a new source.',
  '按结构契约读取 usage.record：未缓存输入、输出、缓存写入是核心字段，缓存读取可选（缺失时输入总量未知）。撤销（undo）的调用照样计入，分叉会话复制的记录只算一次；不读取对话内容。':
    'Reads usage.record by structure: uncached input, output and cache writes are core, cache reads optional (without them total input is unknown). Undone calls still count, forked copies count once; conversations are never read.',
  '按结构契约读取每轮最后一条回复的 metrics：输入、输出是核心字段。输入是否含缓存因服务商而异，所以缓存读写不计入、显示为「—」。一轮可能包含多次模型调用，记录数不等于请求数；分叉会话复制的轮次只算一次；不读取对话内容。旧版（存储迁移前）的任务不读取。':
    "Reads the metrics of each turn's last reply by structure: input and output are core. Whether input includes cache depends on the provider, so cache reads and writes show “—”. A turn may hold several model calls, so records are not requests; forked copies count once; conversations are never read. Tasks from before the storage migration are not read.",
  '按结构契约读取，任何版本只要核心字段齐全就照常统计。缺少终态的记录不参与成功率；历史继承与重复快照不累计。':
    'Read by structure: any version with the core fields is counted. Records without an outcome are left out of the success rate; inherited history and repeated snapshots are not added.',
  '按结构契约读取：每条模型回复的输入、输出、总量是核心字段，缓存与思考计数可选。回退保留的回复照样计入，分支会话复制的回复按编号只算一次；不读取对话内容。':
    'Read by structure: input, output and total of each reply are core; cache and thinking counts are optional. Rewound replies still count, branched copies count once by id; conversations are never read.',
  '按结构契约读取：每条模型回复的输入、输出、总量是核心字段，缓存与思考计数可选。回退（rewind）掉的回复也照样计入，恢复会话复制的历史只算一次；不读取对话内容。':
    'Read by structure: input, output and total of each reply are core; cache and thinking counts are optional. Rewound replies still count, resumed history counts once; conversations are never read.',
  '按结构契约读取：每次模型回复的输入、输出是核心字段，缓存与思考计数可选。同一次回复写成多行、恢复或分叉会话复制的记录都只算一次；与启动脚本来源同时启用时，两边都有的请求只算一次。不读取对话内容。':
    'Read by structure: input and output of each reply are core; cache and thinking counts are optional. A reply written on several lines and resumed or forked copies count once; with the launcher source also on, requests in both count once. Conversations are never read.',
  '推理 Token': 'Reasoning tokens',
  '插件状态未确认、已停止或存在采集缺口；仅统计文件中已有的记录。':
    'The plugin status is unconfirmed, stopped or has gaps; only records in the file are counted.',
  '数据源已变化，请重新分析。': 'Sources changed; analyze again.',
  '数据源设置无效。': 'Invalid source settings.',
  '暂不支持此工具。': 'This tool is not supported.',
  '暂时无法只读打开 Zcode 数据，请稍后重试或重新选择数据库。':
    'Zcode data cannot be opened read-only right now; retry later or choose the database again.',
  '最多添加 20 个工具数据源。': 'Up to 20 tool sources.',
  '未找到 Harness 用量导出文件，请检查插件或重新选择位置。':
    'No Harness usage export found; check the plugin or choose the location again.',
  '未找到本机 Zcode 用量数据库，可在下方选择数据库文件。':
    'No local Zcode usage database found; choose the database file below.',
  '本地采集端口暂不可用。': 'The local collector port is unavailable.',
  '本机分析未完成，原始工具记录不受影响。': 'The local analysis did not finish; tool records are unaffected.',
  '本机索引或分析无法完成，原始工具记录未修改。':
    'The local index or analysis could not finish; tool records were not changed.',
  '来源名称应为 1–120 个字符。': 'Source names are 1–120 characters.',
  '此来源的用量身份或字段格式无法识别，已停止本次合并；其他来源继续统计。':
    "This source's usage ids or fields are not recognized; it is left out this time and other sources still count.",
  '此目录没有 Claude Code 的 projects 会话目录，请选择使用中的 Claude Code 目录（通常是 ~/.claude）。':
    'This folder has no Claude Code projects folder; choose the Claude Code folder in use (usually ~/.claude).',
  '此目录没有 Cline 的 sessions 会话目录，请选择 Cline 的数据目录（通常是 ~/.cline/data）。':
    "This folder has no Cline sessions folder; choose Cline's data folder (usually ~/.cline/data).",
  '此目录没有 Codex sessions 或 archived_sessions，请选择使用中的 Codex 配置目录。':
    'This folder has no Codex sessions or archived_sessions; choose the Codex folder in use.',
  '此目录没有 Gemini CLI 的 tmp 会话目录，请选择使用中的 Gemini CLI 目录（通常是 ~/.gemini）。':
    'This folder has no Gemini CLI tmp folder; choose the Gemini CLI folder in use (usually ~/.gemini).',
  '此目录没有 Kimi Code 的 sessions 会话目录，请选择使用中的 Kimi Code 目录（通常是 ~/.kimi-code）。':
    'This folder has no Kimi Code sessions folder; choose the Kimi Code folder in use (usually ~/.kimi-code).',
  '此目录没有 Qwen Code 的 projects 会话目录，请选择使用中的 Qwen Code 目录（通常是 ~/.qwen）。':
    'This folder has no Qwen Code projects folder; choose the Qwen Code folder in use (usually ~/.qwen).',
  '此账户没有已启用且关联有效的工具数据源。': 'This account has no enabled tool source with a valid link.',
  '用量文件无法打开，请重新选择。': 'The usage file cannot be opened; choose it again.',
  '筛选值无效。': 'Invalid filter.',
  '统计助手步骤 / 用量记录；失败状态与未落盘的重试不可核对。本机统计不代表套餐账单。':
    'Counts assistant steps / usage records; failures and unsaved retries cannot be checked. Local counts are not a plan bill.',
  '计费账户关联已失效，请重新选择或确认。': 'The billing link is no longer valid; choose or confirm it again.',
  '该工具来源已添加；副本也不需要重复添加。': 'This tool source is already added; copies need not be added again.',
  '请添加并启用工具数据源。': 'Add and enable a tool source.',
  '请选择 Codex 配置目录。': 'Choose the Codex folder.',
  '请选择有效的本机用量文件。': 'Choose a valid local usage file.',
  '请选择用量文件。': 'Choose a usage file.',
  '账户关联已变化，请重新分析。': 'Account links changed; analyze again.',
  '这份数据库缺少所需用量字段，暂不支持当前格式。':
    'This database lacks the usage fields needed; its format is not supported.',
  '部分来源未成功同步；合计仅包含可读取的记录。': 'Some sources did not sync; totals include readable records only.',
  '需本机组件已启用。未报告的中间重试、离线及网页聊天不在覆盖范围内。':
    'Needs the local component. Unreported retries, offline time and web chat are not covered.',

  // Messages from the main process (toasts and inline errors)
  '启动项设置未成功，请检查系统登录项设置。': 'Launch at login did not work; check the system login items.',
  '设置无法保存，请检查应用数据目录': 'Settings could not be saved; check the app data folder',
  '暂无可查看的新版本。': 'No new version to view.',
  '请先连接 Claude 账户。': 'Connect a Claude account first.',
  '已还原 Claude Code 的状态栏设置。': 'Claude Code status line restored.',
  '你已经设置了自己的 Claude Code 状态栏，Windows 上暂不支持和它并存，没有修改。可以继续用启动脚本打开 Claude Code。':
    'You already have your own Claude Code status line; on Windows the helper cannot run alongside it, so nothing changed. Keep using the launcher.',
  '已接入：新打开的终端 Claude Code 会话会自动采集套餐额度。':
    'Connected: new Claude Code sessions in a terminal collect plan quota automatically.',
  'Claude Code 设置没有改成，原文件保持不变。请检查该文件的读写权限后重试。':
    'Claude Code settings were not changed; the file is untouched. Check its permissions and retry.',
  请在用量面板中操作: 'Use the usage panel for this',
  请在详细面板中操作: 'Use the main window for this',
  不受信任的请求: 'Untrusted request',
  '操作未完成，请重试或检查本机设置。': 'Something went wrong. Retry or check your settings.',
  '请等待账户连接完成。': 'Wait for the account connection to finish.',
  不支持的工具来源: 'Unsupported tool source',
  请选择数据库文件: 'Choose a database file',
  '请输入有效的模型单价，单位为所选币种 / 百万 Token。':
    'Enter a valid model price in the chosen currency per million tokens.',
  测试模式不保存真实账户: 'Test mode does not save real accounts',
  '正在连接，请等待当前操作完成。': 'Connecting; wait for it to finish.',
  'Claude 本机采集器启动失败，请检查端口占用或本机目录权限。':
    'The local Claude collector could not start; check the port and folder permissions.',
  'Claude 最近额度已载入，请查看同步状态。': 'Recent Claude quota loaded; check the sync status.',
  'Claude 组件已就绪，等待首次额度数据。请在项目目录运行生成的':
    'The Claude collector is ready and waiting for the first quota. In your project folder, run the generated',
  '工具来源暂未添加，请在工具数据源中检查。': 'The tool source was not added; check Tool sources.',
  '配置目录未能自动打开，请从工具数据源位置查看启动配置。':
    'The configuration folder did not open; find the launcher via Tool sources.',
  '配置目录未能自动打开。': 'The configuration folder did not open.',
  '请等待当前连接完成。': 'Wait for the current connection to finish.',
  请在详细面板修改此设置: 'Change this in the main window',
  请在打包后的桌面版启用开机启动: 'Launch at login works in the packaged app',
  设置值不正确: 'Invalid setting',
  不支持的窗口操作: 'Unsupported window action',
  账户不存在: 'Account not found',
  不支持的地址: 'Unsupported address',
  '请先生成诊断信息预览。': 'Preview the diagnostics first.',
  '诊断信息未能保存，请换一个位置重试。': 'Diagnostics could not be saved; try another location.',
  '只能导出工具用量明细。': 'Only tool usage records can be exported.',
  '用量明细暂时无法导出，请稍后重试。': 'Usage records cannot be exported right now; retry later.',
  '当前范围和筛选下没有可导出的记录。': 'No records to export for this period and filter.',
  '用量明细未能保存，请换一个位置重试。': 'Usage records could not be saved; try another location.',
  '请先开启「命令行读取额度」。': 'Turn on “Command-line quota” first.',
  '暂无可安装的新版本。': 'No new version to install.',
  '更新还没有下载完成。': 'The update has not finished downloading.',
  请先开启额度提醒: 'Turn on quota alerts first',
  '当前系统不支持通知，请检查系统通知设置': 'Notifications are not available; check the system notification settings',
  'Claude 本地采集端口不可用，请重启或重新连接。':
    'The local Claude collector port is unavailable; restart or reconnect.',

  // Billing groups, links and coverage (shared modules)
  'Codex 登录身份需要核实，请重新连接并确认归组。':
    'The Codex sign-in identity needs checking; reconnect and confirm the group.',
  '供应商或模型条件无效。': 'Invalid provider or model condition.',
  '关联或账户状态已变化，请重新核对。': 'Links or account status changed; check again.',
  '关联规则不存在。': 'The link rule does not exist.',
  '只能将同平台、同地区和同组织范围的连接归为一个账户。':
    'Only connections of the same platform, region and organization can form one account.',
  '同一来源已有时间和条件重叠的关联，请先调整旧规则的结束时间或筛选条件。':
    'This source already has an overlapping link; change the old rule’s end time or filter first.',
  '存在未同步、延迟或读取失败的数据，请先检查各来源。':
    'Some data is not synced, delayed or failed to read; check the sources first.',
  '工具文件身份或位置已变化，请重新确认关联。': 'The tool file identity or location changed; confirm the link again.',
  '工具来源已移除。': 'The tool source was removed.',
  '工具来源无法访问，请先检查文件位置。': 'The tool source cannot be accessed; check the file location.',
  '工具记录为空或部分记录缺少用量，缺失值不能计为零。':
    'Tool records are empty or partly lack usage; missing values cannot count as zero.',
  '工具费用来自本机单价估算，不作为平台实际账单核对。':
    'Tool cost is estimated from local prices and is not checked against the platform bill.',
  '平台仅提供余额，余额变化不能与工具 Token 或估算费用核对。':
    'The platform provides only a balance; balance changes cannot be checked against tool tokens or cost.',
  '平台仅提供额度窗口，不能换算为工具 Token 或费用。':
    'The platform provides only quota windows, which cannot be converted to tool tokens or cost.',
  '平台尚无可用数据，请先同步主查询连接。': 'No platform data yet; sync the primary connection first.',
  '平台汇总与工具记录的起止时间未严格对齐，当前汇总仅供参考。':
    'Platform totals and tool records do not cover exactly the same times; totals are for reference only.',
  '平台汇总的请求统计口径与本机已报告用量口径尚未确认一致。':
    'The platform’s request counting is not confirmed to match local reported usage.',
  '平台返回的账户身份已变化，请重新确认归组与关联。':
    'The account identity reported by the platform changed; confirm groups and links again.',
  '归组成员已变动，请重新确认此关联。': 'Group members changed; confirm this link again.',
  '所选连接已在另一计费账户组内。': 'The selected connection is already in another billing group.',
  '最多保存 200 条关联规则。': 'Up to 200 link rules.',
  '最多创建 20 个计费账户组。': 'Up to 20 billing groups.',
  '本机采集不能证明覆盖该账户在所有设备和工具上的完整用量。':
    'Local collection cannot prove it covers all usage of this account on every device and tool.',
  '此计费账户尚未关联任何有效工具记录范围。': 'This billing account has no valid tool record scope yet.',
  '此账户尚未提供有效账期，请改选今日或近 7 天。':
    'This account has no valid billing period; choose Today or Last 7 days.',
  '组内连接已移除，请重新确认成员。': 'A connection in the group was removed; confirm the members again.',
  '计费账户归组需要重新确认。': 'The billing group needs confirming again.',
  '计费账户组不存在。': 'The billing group does not exist.',
  '请先建立并确认有效的计费账户组。': 'Create and confirm a valid billing group first.',
  '请明确确认所选连接属于同一个计费账户。': 'Confirm that the selected connections belong to one billing account.',
  '请确认所选记录范围属于这个计费账户。': 'Confirm that the selected record scope belongs to this billing account.',
  '请输入 1–80 个字符的计费账户名称。': 'Enter a billing account name of 1–80 characters.',
  '请选择一个计费账户组。': 'Choose a billing group.',
  '请选择有效的关联起止时间；结束时间必须晚于开始时间。':
    'Choose valid start and end times; the end must be after the start.',
  '请选择组内一个连接作为平台数据来源。': 'Choose one connection in the group as the platform data source.',
  '请选择至少一个连接，每个连接只选一次。': 'Choose at least one connection, each only once.',
  '账户关联无法保存，原设置保持不变。': 'Account links could not be saved; the previous settings are kept.',
  '账户关联配置无法读取，原文件已保留；关联和核对暂停，请恢复备份后重启。':
    'The account link configuration cannot be read; the file was kept and links are paused. Restore the backup and restart.',
  '这些连接返回的账户身份不同，不能归入同一计费账户。':
    'These connections report different account identities and cannot form one billing account.',
  '连接身份或密钥已变化，请重新确认归组与关联。':
    'The connection identity or key changed; confirm groups and links again.',
  '部分关联需要重新确认，相关记录不会归入账户。':
    'Some links need confirming again; their records do not count for the account.',
  '部分连接已不存在，请重新选择。': 'Some connections no longer exist; choose again.',

  // Shared domain modules (quota status, windows, panel)
  未连接账户: 'No account connected',
  需要重新连接: 'Reconnect needed',
  连接已中断: 'Connection lost',
  部分数据未更新: 'Some data not updated',
  等待同步: 'Waiting for sync',
  余额数据暂缺: 'Balance unavailable',
  余额条目暂未返回: 'No balance entries yet',
  当前余额不可用于调用: 'Balance unavailable for calls',
  余额低于提醒金额: 'Balance below reminder',
  有可用余额: 'Balance available',
  当前套餐无可用额度池: 'No quota pool in this plan',
  部分额度已达上限: 'Some quota reached its limit',
  额度偏低: 'Quota low',
  额度充足: 'Quota OK',
  部分额度暂不可获取: 'Some quota unavailable',
  '已到重置时间 · 等待新数据': 'Reset time reached · waiting for new data',
  重置前的值不再代表当前额度: 'The value from before the reset is no longer current',
  '月额度已用尽 · 有购买余额': 'Monthly credits used up · purchased credits left',
  '月额度已用尽 · 有免费余额': 'Monthly credits used up · free credits left',
  可用余额已用尽: 'Available balance used up',
  月额度已用尽: 'Monthly credits used up',
  '窗口已达上限 · 有购买余额': 'Window at its limit · purchased credits left',
  已达窗口上限: 'Window at its limit',
  月额度待同步: 'Monthly credits not synced',
  不重置: 'Never resets',
  当前不设窗口限制: 'No window limit right now',
  '已用不足 1% · 窗口起点待确认': 'Under 1% used · window start not confirmed',
  '未启用 · 首次使用后开始计时': 'Not started · starts with the first use',
  '未启用 · 计时起点待平台返回': 'Not started · start time not returned',
  重置时间暂未返回: 'Reset time not returned',
  '本窗口已到期 · 等待用量同步': 'Window ended · waiting for usage sync',
  未启用: 'Not started',
  额度单位: 'Quota unit',
  周窗口: 'Weekly window',
  月窗口: 'Monthly window',
  工具月额度: 'Monthly tool quota',
  'MCP / 工具': 'MCP / tools',
  套餐共享额度: 'Shared plan quota',
  通用共享额度: 'Shared quota',
  当前窗口: 'Current window',
  近一天窗口: 'Last-day window',
  近一周窗口: 'Last-week window',
  近一月窗口: 'Last-month window',
  '个人 Agent Plan': 'Personal Agent Plan',
  本周额度: 'Weekly quota',
  本账期额度: 'Billing-period quota',
  'Go 共享额度': 'Go shared quota',
  每周额度: 'Weekly quota',
  每月总额度: 'Monthly total',
  '会员总额度（与其他 Kimi 功能共用）': 'Membership total (shared with other Kimi features)',
  '7 天窗口': '7-day window',
  'ZenMux 订阅': 'ZenMux subscription',
  每日: 'Daily',
  每月: 'Monthly',
  '这把 Key 的预算': "This key's budget",
  成员预算: 'Member budget',
  工作区预算: 'Workspace budget',
  工作区成员默认预算: 'Workspace member default budget',
  '工作区 Key 默认预算': 'Workspace key default budget',
  花费上限: 'Spend limit',
  '这把 Key · USD': 'This key · USD',
  预算: 'Budget',
  '预算 · USD': 'Budget · USD',
  'OpenRouter · 这把 Key': 'OpenRouter · this key',
  '上限和花费都只针对这把 Key': 'Limit and spend apply to this key only',
  '平台检测到用量异常，正在观察（服务仍可用）': 'Unusual usage detected; under observation (service still available)',
  '平台判定用量异常，已限制服务': 'Unusual usage; service restricted by the platform',
  账户已暂停: 'Account suspended',
  账户已封禁: 'Account banned',
  账户采样不足: 'Not enough account samples',
  窗口: 'window',
  已达上限: 'at its limit',
  窗口的连续样本不足: 'Not enough continuous samples for the windows',
  近期未新增消耗: 'No new usage recently',
  平台未提供: 'Not provided',
  账户接口: 'Account API',
  平台返回: 'Reported',
  月度余额: 'Monthly balance',
  // T21.1–T21.2 (D28): what happens to the credential
  '只调用这几个查询地址，不调用模型、不修改账户：':
    'Calls only these query addresses; never calls a model or changes the account:',
  '只调用这个查询地址，不调用模型、不修改账户：':
    'Calls only this query address; never calls a model or changes the account:',
  '{v0}加密保存在这台电脑（{v1}），不写进日志。':
    '{v0} is stored encrypted on this computer ({v1}) and never written to logs.',
  '读取代码开源：': 'The code that reads it is open source:',
  查看这个平台的代码: "view this platform's code",
  '建议在平台上单独新建一把 Key（例如命名为「Token 用量助手」），不用时可以单独作废。':
    'Consider creating a separate key on the platform (for example named "Token Usage Assistant"), so you can revoke it on its own.',
  '去 {v0} 创建 Key': 'Create a key on {v0}',
  '建议在火山引擎控制台 → 访问控制新建一个子用户，只授予系统策略 ArkReadOnlyAccess（方舟只读），再用这个子用户的 AccessKey 连接。这是社区实测的做法，未见官方文档说明。':
    "Consider creating a sub-user under Volcengine console → Access control, granting only the system policy ArkReadOnlyAccess (Ark read-only), and connecting with that sub-user's AccessKey. This comes from community testing; the official docs do not describe it.",
  '在 Kimi 开放平台 → 组织管理 → Admin API Keys 新建，权限只勾选 billing:read。需要先完成组织认证；Admin API 仍在测试阶段。':
    'Create it under Kimi Open Platform → Organization → Admin API Keys with only the billing:read scope. The organization must be verified first; the Admin API is in beta.',
  粘贴: 'Paste',
  'Kimi 开放平台 · 组织余额（Admin Key）': 'Kimi Open Platform · organization balance (Admin Key)',
  '填写所选站点的 Kimi 开放平台 Admin API Key（组织管理里创建，只需 billing:read 权限；组织需先完成认证），只读查询组织的可用余额。余额变化不作为实际消费。':
    "Enter a Kimi Open Platform Admin API key for the chosen site (created under Organization, with only the billing:read scope; the organization must be verified first). It reads the organization's available balance only. Balance changes are not treated as spending.",
  '只按官方接口结构说明测试过，未用真实账户核对':
    'Tested only against the official interface description, not checked with a real account',
  '已去掉多余的空格、引号或 Bearer 前缀。': 'Removed extra spaces, quotes or a "Bearer " prefix.',
  '这是 Kimi 的 Admin Key，请选择「Kimi 开放平台 · 组织余额（Admin Key）」。':
    'This is a Kimi Admin Key; choose "Kimi Open Platform · organization balance (Admin Key)".',
  // T20.2–T20.3 (D27): which account the menu bar shows
  菜单栏显示哪个账户: 'Account in the menu bar',
  跟随前台应用: 'Follow the app in front',
  '自动：剩余最少的账户': 'Automatic: the account with the least left',
  '固定：': 'Always: ',
  '显示剩余最少、最需要注意的账户。': 'Shows the account with the least left, the one that needs attention most.',
  '你正在用哪个编程应用，就显示它对应的账户；切换应用时跟着变。':
    'Shows the account of the coding app you are using, and changes when you switch apps.',
  '一直显示这个账户；它被移除后回到「跟随前台应用」。':
    'Always shows this account; if it is removed, the menu bar follows the app in front again.',
  现在显示: 'Showing',
  来自: 'from',
  '还没有切到对应的编程应用，先显示剩余最少的账户。':
    'No matching coding app has been in front yet; showing the account with the least left.',
  'Claude 桌面版': 'Claude desktop app',
  'Codex 应用': 'Codex app',
  'Command Code 应用': 'Command Code app',
  'Claude 订阅账户': 'Claude subscription account',
  'ChatGPT · Codex 账户': 'ChatGPT · Codex account',
  'Command Code 账户': 'Command Code account',
  '终端、VS Code、Cursor 等': 'Terminals, VS Code, Cursor and similar',
  '里面运行着 claude 或 codex 时切到对应账户（Command Code、Kimi 等用 node 运行的命令行工具认不出）':
    'Switches when claude or codex runs inside (command-line tools that run on node, such as Command Code or Kimi, cannot be told apart)',
  '其他应用、分不清时': 'Other apps, or unclear',
  保持上一个账户: 'Keeps the previous account',
  '只用前台应用的标识和终端里的进程名，不读窗口内容和命令行，不保存。其他账户的额度提醒照常通知。':
    "Uses only the front app's identifier and the process names in terminals; never reads window content or command lines, and saves nothing. Quota alerts for other accounts still notify you.",
  '终端或编辑器里的 claude': 'claude in a terminal or editor',
  '终端或编辑器里的 codex': 'codex in a terminal or editor',
  // T20.1 (D27 ①): no active plan and nothing left
  未订阅: 'No plan',
  套餐: 'Plan',
  当前没有有效套餐: 'No active plan',
  '当前没有有效套餐（未订阅），也没有购买或免费余额': 'No active plan, and no purchased or free credits',
  '数据未更新，显示的是上次成功的值。': 'Not updated; showing the last successful value.',
  '尚未同步成功，暂无数据。': 'Not synced yet; no data.',
  周: 'W',
  日: 'D',
  月: 'M',
  工具: 'Tools',
  '需要至少 10 分钟连续且新鲜的账户采样': 'Needs at least 10 minutes of continuous, fresh samples',
  连接账户并确认账期后可查看: 'Available after connecting and confirming the billing period',
};

/** Text built at run time (shared modules, templates with numbers), translated by shape. */
export const EN_PATTERNS = [
  // T21.1 (D28 ①): key format hint
  [
    /^这不像该平台的 Key：通常以 (\S+) 开头。$/,
    (p) => `This does not look like this platform's key; it usually starts with ${p}.`,
  ],
  [
    /^(\d+) 个会话文件的用量格式不兼容，已排除。$/,
    (n) => `${n} session files had an incompatible usage format and were left out.`,
  ],
  [
    /^(\d+) 个会话的用量格式不兼容，已排除。$/,
    (n) => `${n} sessions had an incompatible usage format and were left out.`,
  ],
  [/^(\d+) 个日志的用量格式不兼容，已排除。$/, (n) => `${n} logs had an incompatible usage format and were left out.`],
  [/^(\d+) 条用量记录没有时间，未计入。$/, (n) => `${n} usage records had no time and were not counted.`],
  [/^已排除 (\d+) 条早于本会话创建的复制历史。$/, (n) => `${n} copied records older than the session were left out.`],
  [
    /^部分字段缺失：(.+)，显示为「—」。$/,
    (f) =>
      `Some fields are missing (${f
        .split('、')
        .map((x) => EN[x] || x)
        .join(', ')}) and show “—”.`,
  ],
  [/^（与启动脚本来源重复的 (\d+) 次请求只算一次）$/, (n) => `(${n} requests also in the launcher source count once)`],
  [
    /^(.+) 会话级汇总：每条是一个会话的累计用量，不是请求数$/,
    (name) => `${name} session totals: each record is a session's total, not a request`,
  ],
  [
    /^数据字段有变化：(.+)。$/,
    (body) =>
      'Data fields changed: ' +
      body
        .replace(/新增 /g, 'added ')
        .replace(/不再提供 /g, 'no longer provided ')
        .replace(/；/g, '; ')
        .replace(/、/g, ', ') +
      '.',
  ],
  [/^(\d+) 条记录缺少用量，未计为零$/, (n) => `${n} records lack usage and are not counted as zero`],
  [
    /^部分字段缺失：(.+)，显示为「—」$/,
    (f) =>
      `Some fields are missing (${f
        .split('、')
        .map((x) => EN[x] || x)
        .join(', ')}) and show “—”`,
  ],
  [/^(\d+) 天 (\d+) 小时后重置$/, (d, h) => `Resets in ${d}d ${h}h`],
  [/^(\d\d:\d\d:\d\d) 后重置$/, (time) => `Resets in ${time}`],
  [
    /^Claude 桌面版会话：安装额度同步模组；终端会话：运行生成的 (.+)，或在账户连接里「接入所有会话」。收到套餐额度后才算同步成功。$/,
    (file) =>
      `Claude desktop sessions: install the quota-sync mod. Terminal sessions: run the generated ${file}, or use “Connect every session” in the account connection. Synced once plan quota arrives.`,
  ],
  [/^(\d+) 小时窗口$/, (n) => `${n}-hour window`],
  [/^(\d+) 天窗口$/, (n) => `${n}-day window`],
  [/^(\d+) 分钟窗口$/, (n) => `${n}-minute window`],
  [/^额度窗口 (.+)$/, (id) => `Quota window ${id}`],
  [/^(\d+) 小时$/, (n) => `${n} hours`],
  [/^([A-Z]{3}) 余额$/, (c) => `${c} balance`],
  [/^余额（另有 (\d+) 种币种）$/, (n) => `Balance (${n} more currencies)`],
  [
    /^按最近 (\d+) 分钟的速度，(.+)约 (.+)后触顶（早于重置）$/,
    (m, name, d) =>
      `At the pace of the last ${m} min, ${windowName(name)} reaches its limit in about ${minutesText(d)} (before reset)`,
  ],
  [
    /^按最近 (\d+) 分钟的速度，重置前不会触顶$/,
    (m) => `At the pace of the last ${m} min, no limit is reached before reset`,
  ],
  // T18.2: the claim names the windows it covers when the recent pace cannot speak for every window.
  [
    /^按最近 (\d+) 分钟的速度，(.+)重置前不会触顶$/,
    (m, names) =>
      `At the pace of the last ${m} min, ${names
        .split('、')
        .map(windowName)
        .join(', ')} won't reach the limit before reset`,
  ],
  [/^(.+)已达上限$/, (name) => `${windowName(name)} reached its limit`],
];
