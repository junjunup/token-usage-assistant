# 项目交接：当前状态快照

> 更新：2026-12-25。本文只写**当前**状态；版本历史见 [CHANGELOG.md](CHANGELOG.md)，旧交接原文见 [docs/history/PROJECT_HANDOFF-through-1.8.0-beta.5.md](docs/history/PROJECT_HANDOFF-through-1.8.0-beta.5.md)。
> 规则见 [AGENTS.md](AGENTS.md)；进行中的工作见 [IMPROVEMENT_PLAN.md](IMPROVEMENT_PLAN.md)；Mac 菜单栏状态与灵动岛设计见 [docs/island-1.9.0-design/HANDOFF.md](docs/island-1.9.0-design/HANDOFF.md)。

## 1. 当前版本与环境

- 版本：`1.9.0-beta.9`（`package.json`）。2026-12-23 打标签 `v1.9.0-beta.9`（→ `e2f0b35`）并发布到源码仓库与 [安装包仓库](https://github.com/junjunup/TokenUsageAssistant/releases/tag/v1.9.0-beta.9)（均为 prerelease），安装包仓库 README 同时更新；内容为阶段 18–23（限额体检、过期额度显示「—」与恢复通知、菜单栏跟随前台应用、Claude 桌面版额度同步模组、填 Key 的说明、macOS 安全加固）。上一个发布：`1.9.0-beta.8`。2026-11-23 打标签 `v1.9.0-beta.8`（→ `11df5e6`）并发布到源码仓库与 [安装包仓库](https://github.com/junjunup/TokenUsageAssistant/releases/tag/v1.9.0-beta.8)（均为 prerelease）；内容为阶段 16–17（主界面重排、总览并排显示账户与本机工具用量、设置分标签与账户列表、「需要重新连接」、账户读不出来时的说明）。上一个发布：`1.9.0-beta.7`（`package.json`）。2026-11-05 打标签 `v1.9.0-beta.7`（→ `f2e09cd`）并发布到源码仓库与 [安装包仓库](https://github.com/junjunup/TokenUsageAssistant/releases/tag/v1.9.0-beta.7)（均为 prerelease）；内容为阶段 11–14（全部账户总览、Windows 托盘面板、首次启动向导、Windows 自动更新、Claude 一步接入与会话日志、更多工具与平台、导出 CSV 与命令行、余额提醒、服务商状态、英文界面），新功能多数只有样例验证。上一个发布：2026-10-29 打标签 `v1.9.0-beta.6`（→ `f3f1bd2`）并发布到源码仓库与 [安装包仓库](https://github.com/junjunup/TokenUsageAssistant/releases/tag/v1.9.0-beta.6)（均为 prerelease）；内容为阶段 10 的 T10.1 Kimi 开放平台余额、T10.2 OpenRouter Key 上限与花费（两个平台都只做过样例验证）。上一个发布：2026-10-28 打标签 `v1.9.0-beta.5`（→ `9fa277c`）并发布到源码仓库与 [安装包仓库](https://github.com/junjunup/TokenUsageAssistant/releases/tag/v1.9.0-beta.5)（均为 prerelease）；内容为阶段 9 的 T9.1–T9.15，另含 T8.13 与 H3 说明更正；安装包仓库 README 同日按 `docs/installer-repo/README.md` 更新。上一个发布：2026-10-25 打标签 `v1.9.0-beta.4`（→ `d2174b1`）并发布到源码仓库与 [安装包仓库](https://github.com/junjunup/TokenUsageAssistant/releases/tag/v1.9.0-beta.4)（均为 prerelease）；内容为 T6.1 平台验证等级、T6.2 覆盖范围报告、T6.3 说明渐进披露。上一个发布：2026-10-25 打标签 `v1.9.0-beta.3`（→ `ce60aa7`）并发布到源码仓库与 [安装包仓库](https://github.com/junjunup/TokenUsageAssistant/releases/tag/v1.9.0-beta.3)（均为 prerelease）。稳固版：T8.1 Electron 44.9.3、T8.2 设置向前兼容、T8.3 锁屏兜底、T8.4 Claude 额度结构校验、T8.5 Claude 采集端口自动更换、T8.6 开发包检查更新与账户加载耗时、T8.7 许可证随包，以及 T8.10 发版流程加固。上一个发布：2026-10-23 打标签 `v1.9.0-beta.2`（→ `237987f`），源码仓库 Release 与安装包仓库 Release 均为 prerelease。
- 开发机：用户的 Apple Silicon Mac（macOS 15.7.9，Node 24.21.0，pnpm 11.19.0；本机没有全局 pnpm，用 `corepack pnpm@11.19.0` 运行）。项目路径：`~/Documents/commandcode-companion`。用户另有一台 Windows 电脑（D17 ③），用于 Windows 真机验收；执行模型不能直接操作它。
- 版本控制：Git，源码仓库 https://github.com/junjunup/token-usage-assistant（`main`；2026-10-18 由 commandcode-companion 改名并公开，MIT，见 D11），最新标签 `v1.9.0-beta.9`（上一个 `v1.9.0-beta.8`）。CI（`ci.yml`）在每次推送时运行；打包、校验、升级验证由 Release 工作流完成（见 [docs/RELEASING.md](docs/RELEASING.md)）。阶段 1–5 已完成（性能基线见 [docs/perf-baseline.md](docs/perf-baseline.md)）。
- 发布产物：放在仓库外的 `~/Documents/TokenUsageAssistant-releases/`，每个版本一个目录（例如 `release-v1.9.0-beta.2/`），CI 报告同时存进 `docs/verification-<版本>/`。四种安装包由 CI 的 Release 工作流产出（见 [docs/RELEASING.md](docs/RELEASING.md)）；公开安装包仓库 https://github.com/junjunup/TokenUsageAssistant（只放安装包）由手动触发的 Publish 工作流发布，目前公开的最新版本是 1.9.0-beta.9（之前公开过 1.8.0-beta.7、beta.8 和 1.9.0-beta.1–beta.8）。beta.5 及更早的 Windows 双包在旧 Windows 机器上。发布用的 secret `PUBLIC_RELEASE_TOKEN`（fine-grained，只授权该公开仓库的 Contents 读写）由用户于 2026-10-15 设置，**2027-01-13 到期**，到期前需要重新生成并用 `gh secret set PUBLIC_RELEASE_TOKEN -R junjunup/token-usage-assistant` 覆盖。
- 测试基线：`pnpm run test:desktop` 共 567 项，本机 560 通过 / 0 失败 / 7 跳过（6 项 Harness 运行时未装、1 项只在 Windows 运行）；CI 装有两个已验证版本的 Harness 运行时，macOS 566 / 0 / 1，Windows 560 通过、7 项平台跳过（T24.1）。ESLint：0 个错误、0 个警告（T15.1）；`pnpm run typecheck`（T5.5，TypeScript 7.0.2）通过（T4.5b 后；React hooks 的禁用已全部移除，其余逐行禁用都注明了原因）。

## 2. 各能力证据等级

①合成契约测试；②打包原生 smoke（隔离样例）；③真实账户或真机验收。

| 能力 | 等级 | 说明 |
|---|---|---|
| Command Code 额度 | ①②，部分 ③ | Windows 上观察过真实账户快照；未与官网逐项核账 |
| GLM / MiniMax / 火山 | ①② | 用户没有这些平台的订阅，只做了官方契约样例验证 |
| DeepSeek 按量余额 | ①② | 未在真实账户上测试 |
| OpenCode Go 额度 | ①② | 未在真实 Go 账户上测试 |
| Codex 订阅额度 | ①②，部分 ③ | Windows 上做过真实 ChatGPT Pro 只读查询；Mac 上未测（1.8.0-beta.2 修复后待复测，验收清单第 7 项） |
| Claude 订阅额度 / 组件 | ①②，部分 ③ | 2026-10-18 起在 Mac 上连接了真实 Claude 账户；2026-10-19 确认 5 小时 / 每周额度与用量文件都能正常同步；未与官网核账。T18.3 起 Mac 的状态栏组件与启动脚本是 sh + curl：①② 通过；2026-11-24 测试包 dev.4496aba 上 ③（Claude 代测）：「接入所有会话」写入正确、命令经真实助手往返正常。**Claude 桌面版的 Code 标签不运行自定义状态栏命令**；2026-11-24 起桌面版会话的额度来自额度同步模组（T19.1，③ Claude 代测：用 README 的一行命令安装后，新开的桌面版会话交来实时额度与真实重置时间）；终端会话的状态栏尚未实测 |
| Zcode 工具用量 | ①②，部分 ③ | Windows 上用真实数据库验证过元数据聚合 |
| OpenCode / Harness / Codex rollout / Claude 导出 | ①② | Harness 官方运行时测试需单独安装（本机跳过） |
| 账户关联与核对 | ①② | 未做真实账户核账；当前数据无法给出真实差值 |
| Mac 打包版 | ② | `codesign` 通过，打包后 smoke ok，`spctl` rejected（预期）；真机验收未完成 |
| Mac 菜单栏图标 / 弹出面板 / 设置（1.9.0-beta.x） | ①②，部分 ③（Claude 代测） | 原生 smoke 覆盖图标、面板与设置联动；2026-10-18 Claude 用 computer use 在用户 Mac、真实账户上代测（D12 ②）：第 12、14、15 项通过，第 16、17 项部分完成，见验收清单；浅色 / 深色切换与告警色、系统截图 / 录屏 / 会议共享、锁屏、外接屏、多桌面空间、全屏中点图标待用户真机 |
| Windows 打包版 | ②（beta.5 时） | 实际 NSIS 覆盖安装、重启自启动未测 |

可用于真实账户验收的平台：Codex（ChatGPT 订阅）、Command Code、Zcode；Claude、GLM、MiniMax、火山目前只有契约样例。

## 3. 模块结构

| 模块 | 职责 |
|---|---|
| `desktop/main.cjs`、`preload.cjs` | Electron 主进程：窗口、托盘、受限 IPC、原生文件选择器；smoke 模式只通过 `desktop/smoke/index.cjs` 接入（T5.4）；preload 暴露受限桥接 |
| `desktop/platform.cjs` | Windows / Mac 平台差异（数据目录、启动器、窗口行为） |
| `desktop/branding.cjs` | 窗口图标、任务栏信息 |
| `desktop/widget-bounds.cjs` | 悬浮窗展开/收起时的位置计算 |
| `desktop/store.cjs` | 加密本地存储（DPAPI / Keychain）、`atomicWrite`、设置 |
| `desktop/logger.cjs` | 本机诊断日志（`logs/app.log`，JSON Lines，白名单字段 + 脱敏，1 MB 轮转保留 3 份；T3.2） |
| `desktop/accounts.cjs`、`monitor.cjs`、`history-db.cjs`、`history.cjs` | 多账户管理、单账户轮询、额度历史（T4.1 起存 `history.sqlite`；`history.cjs` 是数据库打不开时的 JSON 兜底，也用于迁移） |
| `desktop/api.cjs` | Command Code 客户端 |
| `desktop/providers.cjs`、`provider-catalog.cjs`、`provider-domain.cjs` | GLM / MiniMax / 火山 / DeepSeek / OpenCode Go 客户端、平台目录、额度归一化 |
| `desktop/providers/`（`index.cjs` 与每个平台一个文件） | 平台注册表（T5.3a）：元数据、请求构造、响应体错误分类、归一化、官方页面；`provider-catalog.cjs`、`providers.cjs` 和 `main.cjs` 的官方页面都由它派生 |
| `desktop/tool-kinds/`（`index.cjs` 与每种工具一个文件） | 工具来源种类注册表（T5.3b）：默认名称、原生选择器、`inspect`、`scan`、是否做重叠检查；`tool-sources.cjs`、`tool-worker.cjs` 和 `main.cjs` 的选择器都由它派生 |
| `desktop/menubar-status.cjs` | 菜单栏状态投影（T7.4，纯模块、严格类型检查）：从各账户的数据决定菜单栏图标显示哪个账户 / 窗口、文字和告警色；同一账户内额度窗口优先、金额兜底（T7.9） |
| `desktop/account-overview.cjs`、`src/AccountsOverview.jsx` | 全部账户视图（T11.1，纯模块、严格类型检查；也生成到 `src/generated/`）：按菜单栏同一规则（`menubar-status.cjs` 的 `rankAccounts`）排出所有账户，供总览顶部的卡片网格和多账户时的悬浮窗使用；金额按 D17 ④ 两位小数（`balance-domain.cjs` 的 `compactAmount`） |
| `desktop/menubar-panel.cjs` | 菜单栏面板视图模型（T7.6，纯模块、严格类型检查；也生成到 `src/generated/` 供浏览器预览） |
| `desktop/menubar-popover.cjs`、`desktop/panel-placement.cjs`、`src/Panel.jsx`、`src/panel.css` | 菜单栏 / 托盘弹出面板（T7.6 Mac；T11.2 Windows）：窗口与收起；定位是纯模块（Mac 在图标下方带箭头，Windows 贴托盘所在的任务栏边）；渲染面 `?surface=panel`，只能调用 5 个面板专用 IPC |
| `desktop/menubar-icon.cjs`、`desktop/menubar-render/` | 菜单栏 / 托盘动态图标（T7.5 Mac；T11.2 Windows）：隐藏渲染页用 canvas 画刻度环（Mac 另有数值；Windows 只画环，16 / 20 / 24 / 32 px 各一张），主进程设为托盘图标；Mac 上检测图标是否被系统藏到刘海后面 |
| `desktop/balance-domain.cjs` | DeepSeek 余额归一化与金额格式 |
| `desktop/domain.cjs` | 通用额度状态与重置描述 |
| `desktop/subscriptions.cjs`、`subscription-status.cjs` | Codex / Claude 订阅额度归一化与连接状态 |
| `desktop/codex-rpc.cjs`、`codex-connect.cjs`、`codex-reader.cjs` | Codex 只读 app-server RPC、配置发现与连接、rollout 本机快照读取 |
| `desktop/claude-collector.cjs`、`claude-statusline.cjs`、`claude-launcher.cjs`（+ `.ps1`） | Claude 本机 OTLP / statusLine 采集组件与启动器 |
| `desktop/metadata-json.cjs` | 白名单 JSON 元数据投影 |
| `desktop/tool-sources.cjs`、`tool-worker.cjs` | 工具来源管理（zcode / harness / codex / claude-code / opencode）、单活动 worker、取消与超时 |
| `desktop/zcode-reader.cjs`、`zcode-worker.cjs`、`opencode-reader.cjs`、`harness-reader.cjs` | 各工具来源的只读读取 |
| `desktop/tool-analytics.cjs`、`analytics-core.cjs`、`analytics-service.cjs` | 统一工具记录、聚合、账户分析与工具分析分路 |
| `desktop/association-rules.cjs`、`associations.cjs` | 关联规则与比较（纯函数）；关联持久化与身份校验 |
| `desktop/smoke/`（`index.cjs`、`*-native-smoke.cjs`、`smoke-fixture.cjs`、`tool-fixture.cjs`、`opencode-fixture.cjs`）；`desktop/analytics-fixture.cjs`、`provider-fixture.cjs` | smoke 模式的流程、原生自检和合成数据（都会打进包，因为原生 smoke 测的就是真实的包）；后两个 fixture 同时用于浏览器预览的生成，所以留在 `desktop/` |
| `src/DesktopApp.jsx` 等 | 渲染进程界面；`desktop-preview.js` / `preview-analytics.js` / `tools-preview.js` 提供浏览器预览数据 |
| `src/generated/` | 由 `scripts/prepare-analytics-preview.mjs` 从 `desktop/` 纯模块生成（不入库） |
| `integrations/deepseek-harness/` | 可选 Harness 统计插件，独立交付 |

## 4. 存储文件（userData 下）

| 文件 | 内容 |
|---|---|
| `settings.json` | 偏好和窗口位置 |
| `accounts.encrypted.json` | 账户列表（加密） |
| `accounts/<id>/credentials.encrypted.json`、`snapshot.json`、`history.json` | 单个账户的凭据（加密）、最近快照；`history.json` 自 T4.1 起只读（迁移来源，保留用于回滚） |
| `history.sqlite`（及 `-wal`/`-shm`） | 所有账户的额度历史，按账户指纹区分；删除账户时一并删除其记录 |
| `tool-sources.json`、`tool-source-status.json` | 工具来源配置、最近成功时间 |
| `tool-usage.sqlite` | 助手自己的工具元数据索引（不含正文） |
| `local-source.json`、`local-pricing.json` | 1.3 旧 Zcode 来源（保留用于回退）、本机单价 |
| `account-links.json` | 账户组和关联规则（不含凭据） |
| `claude-collector/` | Claude 组件配置、导出（`usage.jsonl`）、状态、会话映射、启动器 |
| `logs/app.log`（及 `.1`、`.2`） | 诊断日志：只有模块、错误分类和白名单字段（阶段、状态码、errno、平台、来源类型、耗时、退出码、计数、版本号），不含错误原文、路径、标签或密钥 |

目录：Windows 为原 Electron userData；Mac 打包版为 `~/Library/Application Support/TokenUsageAssistant`，Keychain 条目 `TokenUsageAssistant Safe Storage`；Mac 开发版（T3.1 起）为 `TokenUsageAssistant-Dev` 目录和 `TokenUsageAssistant-Dev Safe Storage` 条目；Mac 上的 `--smoke-test` 用隔离目录和独立的 `TokenUsageAssistant-Smoke Safe Storage` 条目。

## 5. 未完成的验收项

- 各平台的真实账户核账：GLM、MiniMax、火山、DeepSeek、OpenCode Go、Claude（需要用户开通并在应用内配置）。
- Mac 真机验收（逐项清单见 [docs/MAC-ACCEPTANCE-CHECKLIST.md](docs/MAC-ACCEPTANCE-CHECKLIST.md)，由用户在真机执行，也可由 Claude 代测并标注「③（Claude 代测）」）：DMG 安装与首次打开、Keychain 授权（包括覆盖升级后）、菜单栏托盘、悬浮窗（所有桌面空间、全屏之上）、睡眠唤醒刷新、登录项、真实 Codex 连接、Zcode / OpenCode 同步、通知权限、空闲资源占用、窗口位置保留。
- Windows：NSIS 覆盖安装升级、重启后自启动、真实工具的持续使用。
- 两小时稳定性测试：未完成，用户已叫停，不再进行。

## 6. 需要你亲手做的事（D13 第三档，在版本节点一次交给你）

- ~~创建自签名代码签名证书~~（2026-10-25 已创建，实测对钥匙串弹窗无效，本机构建已改回 ad-hoc；证书留在「我的证书」里无影响，可自行删除）。打包时的 smoke 已不再弹窗；装新版本时正式条目仍会弹一次授权，点「始终允许」。
- ~~用浏览器下载 DMG 实测首次打开~~（2026-10-25 完成，H3）：macOS 15.7.9 上弹窗里没有「打开」按钮，要到「系统设置 → 隐私与安全性」点「仍要打开」；README、验收清单第 1 项、AGENTS（D4）、RELEASING、打包脚本提示和公开发布说明模板已改。已发布的 1.9.0-beta.1–beta.4 Release 说明和安装包仓库的 README 也已按你的决定改为新写法（只改这一句）。
- ~~换装正式版~~（2026-10-25 完成）：「应用程序」里已是 1.9.0-beta.4（原来是 1.9.0-beta.1-dev），2 个账户正常加载、没有弹钥匙串授权。**可选**：现在应用从系统的临时「隔离副本」路径运行（执行模型是用命令复制安装的，没经过访达拖拽）。数据目录不受影响；想消除的话，自己在访达里把应用拖出「应用程序」再拖回去（系统可能要你输入登录密码）。
- ~~告诉执行模型你在用的 Harness 版本~~（2026-10-25 执行模型只读查到）：DeepSeek Harness **0.2.1-rc.2**（另装有 DSH Desktop Beta 2.0.17-beta.1），而本项目的 Harness 支持锁定在 0.1.7-rc.1。T8.13 据此再定去留。
- **在 DeepSeek Harness 里安装用量导出插件 1.5.0**（T8.13 完成后，可选）：插件已放在 `~/.token-usage-assistant/harness-plugin`。退出 DeepSeek Harness 后在终端运行 `npx --yes @deepseek-ai/dsh@0.2.1-rc.2 plugin --profile desktop add "$HOME/.token-usage-assistant/harness-plugin"`，重新打开 Harness；再在助手「账户与设置 → 工具数据源」添加 DeepSeek Harness，选 `~/.token-usage-assistant/harness/usage.jsonl`。只统计安装之后的用量，不补历史。
- **真机验收剩余项**（2026-10-25 Claude 已代测能做的部分，见验收清单第 13、16、17 项）：切换「系统设置 → 外观」看图标变化；用尽时的红色；录屏、会议共享、锁屏、快速切换用户；外接屏、多桌面、全屏应用中点图标；锁屏暂停与恢复（T4.4、T8.3）。
- **阶段 11 已确认（2026-10-31）**：你确认了 T11.1–T11.3 的实现截图（21 张）、T11.4 的草图（12 张）和首发帖草稿 `work/t11/launch-posts.md`（不入库），T11.4 已据此实现（实现截图 `docs/design/T11.4-onboarding/impl-*.png` 共 12 张，与草图的差异见执行记录，下个节点一并确认）。T11.5 已于 2026-11-01 在你的真实账户上复测（`/Applications` 里现在是测试包 1.9.0-beta.6-dev.383a361）：隐藏时 CPU 约 1.5% → 0.08%，6 分钟时内存约 483 → 451 MB，见 [性能基线第 4 节](docs/perf-baseline.md)。
- **阶段 15「首发」需要你做的（D22）**：① 在日常用的 Mac 和 Windows 上装 [1.9.0-beta.7](https://github.com/junjunup/TokenUsageAssistant/releases/tag/v1.9.0-beta.7)（1.9.0 门槛的「日常使用一周」从装上算；这台 Mac 2026-11-06 已装好，最早 11-13 满一周，Windows 还要你装）；② 在 Windows 电脑上按 [Windows 真机验收清单](docs/WINDOWS-ACCEPTANCE-CHECKLIST.md)（已补到 22 项）验收，第 4、16 项等 1.9.0 发布后再做；③ Command Code 账户返回 401，Key 可能失效了，要用的话在应用里重填；T15.2 核对放到后面时，再告诉执行模型有哪些真实账户、常用哪些工具；④ 为 README 截一张 Windows 实机截图：只截任务栏托盘区域的刻度环（图标不画数字，不含账户信息），不要带悬停提示和面板，避免真实账户数据进仓库（T15.4）；总览和面板用示例数据的图，已经有了；⑤ 发版后在 linux.do、V2EX 发首发帖（执行模型写草稿）；首发之后申请 SignPath 免费开源签名。
- **阶段 13 需要你在真机上点一下的**（可选，不影响继续开发）：开发版里 Claude 账户的「账户连接 → 接入所有会话」，确认后开一个 Claude Code 会话看额度是否采集（会改你的 `~/.claude/settings.json`，可一键还原）；有 Cline / Goose / Crush / Kilo Code、硅基流动 / 阶跃星辰 / ZenMux 账户的话，添加后看数字是否和官方控制台一致；导出一份 CSV 用 Excel 打开看看。
- **发帖与投稿**：已由执行模型代投（2026-12-23，你授权）[科技爱好者周刊](https://github.com/ruanyf/weekly/issues/15662) 和 [HelloGitHub](https://github.com/521xueweihan/HelloGitHub/issues/5212)，有回复由执行模型跟进。仍只能你自己做的（可选，材料在本机 `work/t23/发帖材料.md`，不入库）：V2EX（要真人验证与登录，且要用你自己的话写，直接贴 AI 写的内容可能被封号）、linux.do（站规要求自己写）、awesome-claude-code 的网页表单（只收本人提交）。
- **装 1.9.0-beta.9**（2026-12-23 发布）：Windows 上从 beta.8 安装版用「检查更新」→「下载并安装」→「重启并安装」升级，这就是 [Windows 验收清单](docs/WINDOWS-ACCEPTANCE-CHECKLIST.md) 第 16 项，验收清单已改为在 beta.9 上做。Mac 上「应用程序」里还是测试包 `dev.74404f0`（没有阶段 22 的修复）；换成正式 beta.9 时钥匙串会再弹一次授权，点「始终允许」。
- **（旧）试用 1.9.0-beta.7**（可选）：Windows 上从 beta.6 升级要手动下载安装一次（beta.6 没有自动更新）；之后的版本可以在「检查更新」里点「下载并安装」。Mac 覆盖安装后可能弹一次钥匙串授权。英文界面可在「账户与设置 → 语言 · Language」切换试看。
- **`PUBLIC_RELEASE_TOKEN` 于 2027-01-13 到期**：到期前重新生成并设置。

## 7. 下一步

- **当前：阶段 24「盲审后换方向」（D32，2026-12-25）已完成，只进 main，不发版**：你要第三方盲审、大胆审视方向、改到盲审通过。限额体检成了主打，回答「Claude 的限额一共挡了你多久」（小时数，不只是次数）；桌面应用放第二，说法是「被拦之前就知道」；不再加平台；平台表分成「和真实账户核对过」与「只用样例测过」两张。盲审第十一轮通过：首页和网页挑不出不成立的说法（改动前 15 条）。评审是 Claude 模型，不是真人；和同类项目放在一起选的测试，改动前后都达标，看不出换方向更吸引人——要看投稿之后有没有人用。投稿 [1c7 列表 #2551](https://github.com/1c7/chinese-independent-developer/issues/2551) 已于 2026-12-23 被收录；周刊与 HelloGitHub 还没有回复。还没做的：终端里的真实 Claude Code 会话试一次改写后的状态栏组件；Firefox 与 Windows 浏览器里试网页。
- **T23.6 网页（D31，2026-12-23）**：<https://junjunup.github.io/token-usage-assistant/>，源码在 `site/`。拖入 Claude Code 日志文件夹就看到过去 30 天被拦的每一次，下面是应用界面的在线演示。2026-12-23 你同意后已上线：GitHub Pages 由 `pages.yml` 部署，main 上改到 `site/`、`src/`、体检脚本或 README 截图时自动重新部署；源码仓库的主页链接已改为这个网页。网页不加统计，访问量看不到。只在 Mac 上测过 Chrome 和 Safari 的内核；没有在 Firefox、Windows、Linux 上测过。
- **依赖告警（T23.7，2026-12-25）**：26 个 Dependabot 告警全部处理，只进 main，不发版。`pnpm-workspace.yaml` 里有四条版本覆盖（`minimatch`、`tar`、`node-gyp`、`semver`），每条写明了什么时候可以去掉；`tar` 和 `node-gyp` 要一起动。electron-builder 27 正式版或 electron-updater 的下一个 6.8.x 出来后先看能不能去掉。随下一个版本进安装包的只有 `semver` 7.8.6。
- **阶段 23「让人找得到」（D30，2026-12-22）**：你让执行模型自己规划和维护，目标是第一个 star。查到两个仓库近 14 天的访问量都是 0——问题是没人看到，不是看了不喜欢。T23.1「限额体检」：一条命令、不装应用，看过去 30 天被 Claude 限额拦了几次（`integrations/limit-checkup`）；T23.2 README 首屏重写、中英文新截图、仓库简介与标签。1.9.0-beta.9 已发布（2026-12-23）；发帖由你来。先看这个脚本有没有人用，再决定要不要把体检做进应用；发帖后 30 天内外部下载不到 20 次、也没有反馈，就转为自用维护。
- **上一阶段：阶段 22「可信度修复」（D29，2026-12-22）已完成，随 1.9.0-beta.9 发布**：执行模型做了第二次第三方深度审查（报告只在本机 `work/reports/第三方深度审查 2026-12-22.md`），你选了「先修这批」。T22.1 过了重置时间的窗口显示「—」，到点通知恢复；T22.2 移除来源时清干净索引；T22.3 更新检查改用不限流的地址、失败会说明；T22.4 百分比标「剩余」、点卡片滚到详情。你的 Mac 上仍是测试包 `dev.74404f0`，装上 beta.9 才看得到。
- **上一阶段：阶段 21「让用户放心地填 Key」（D28，2026-11-25）已完成，未发版**：连接表单列出只调用的地址（由实际请求代码生成）、本机加密、源码链接、建议单独新建 Key、官方 Key 页面直达，「粘贴」按钮会整理多余的空格 / 引号 / `Bearer `；火山引导建只读子用户（`ArkReadOnlyAccess`，社区实测）；新平台「Kimi 开放平台 · 组织余额（Admin Key）」（只读账单权限，样例验证）。测试包 `1.9.0-beta.8-dev.74404f0`（含阶段 18–21）已装进「应用程序」。
- **当前：阶段 20「菜单栏显示哪个账户」（D27，2026-11-25）已完成，未发版**：已取消的 Command Code 套餐显示「未订阅」、不告警、排最后（T20.1）；Mac 菜单栏默认跟随前台应用——Claude 桌面版、Codex 应用、Command Code 应用直接对应，终端与编辑器里只运行着 `claude` 或 `codex` 时切到对应账户，其他应用保持上一个；也可改成「自动」或固定某个账户（T20.2–T20.3）。测试包 `1.9.0-beta.8-dev.aac8b57`（含阶段 18–20）已装进「应用程序」，你在真实数据下确认菜单栏跟随切换正常（2026-11-25）。
- **当前：阶段 19「Claude 桌面版的实时额度」（D26，2026-11-24）已完成，未发版**：Claude 桌面版不运行状态栏命令，桌面版会话的额度改由额度同步模组提供（`integrations/claude-desktop-mod`，一行命令 `claude plugin install token-usage-quota-sync --marketplace junjunup/token-usage-assistant` 安装，已装在你的 Mac 上并实测）；Claude 账户详情显示是否已安装并给出安装命令；「接入所有会话」改为只说终端会话。额度只用真实数据，不估算（用户 11-24 明确）。「应用程序」里的测试包 dev.4496aba 不含 T19.2 的界面，模组的数据照常进入它。

- **当前：阶段 18「审查修复」（D25，2026-11-23）已完成，未发版**：执行模型做了一次第三方全面审查（报告只在本机 `work/reports/第三方全面审查 2026-11-23.md`），你选了「先修高优先级问题」。T18.1 托盘 / 菜单栏面板的账户按剩余最少排序；T18.2 节奏只推算样本时长 12 倍以内、百分比窗口变化不足 3 个点不推算；T18.3 Mac 上的 Claude 状态栏组件与启动脚本改为 sh + curl，Electron 的 RunAsNode 关闭（此前同一用户的其他程序可借应用本身读出钥匙串密钥、解密已保存的 Key），「接入所有会话」把原来的状态栏命令写进新命令，删除助手后照常运行；之后你选「继续修剩余问题」：T18.4 读取本机记录时只解码用量字段名、回复内容从头到尾不解码；T18.5 Claude 启动脚本接受 2.1.251 及以后的任何版本。审查提出的方向问题（先做需求实验，再在「Coding Plan 体检」与维护模式之间选）**你还没有表态**，没有写进计划。下次发版后打开一次助手，状态栏命令与启动脚本会自动换成新写法。

按 [IMPROVEMENT_PLAN.md](IMPROVEMENT_PLAN.md) 第 3 节的任务总览和推荐顺序执行；每个任务完成后更新该文件的执行记录。

- **当前：阶段 17「真实数据下好用」（D24，2026-11-20）**：执行模型从产品角度审视了新布局，在你的测试包上发现：你的 Claude Code 用量（桌面版，记在会话日志里）没接上，总览近 7 天只有 3 条记录；Command Code 的 Key 失效被显示成红色「$0.00 · 上次的值」。**T17.1–T17.7 已完成（2026-11-20，未发版）**：总览列出已发现、未添加的工具；Key 失效写「需要重新连接」；设置的账户改为账户列表（你确认了草图）；用量分析标签改为「本机工具 / 账户统计 / 数据覆盖」；账户详情说明进 ⓘ；页头页脚瘦身。2026-11-23 在你的 Mac 上用真实账户代测通过（③ Claude 代测）：账户列表、「需要重新连接」、分析标签、本机工具（会话日志近 7 天约 3.2 亿 Token）；代测中发现并修了 T17.8（账户读不出来时误显示成「没有账户」）与 T17.9（重新统计时数字变空）。「应用程序」里是测试包 1.9.0-beta.7-dev.5038918（不含 T17.9）。README 首图随下次发版再换。
- **上一阶段：阶段 16「聚焦用量监测」（D23，2026-11-19）**：你定下目标「真正有用户、长期投入」，选定先做一个专注于用量监测的产品，并重排主界面。在现有应用上收窄：导航减为总览 / 用量分析 / 设置，覆盖范围报告并入用量分析，设置分标签，总览上面是全部账户、下面是本机工具用量，外围功能收进「高级」不删除。**T16.1–T16.3 已完成（2026-11-20 合并，未发版）**：你确认了实现截图（`docs/design/T16-focus/`，示例数据）；本机工具查询一次只跑一个，总览改为一次 7 天查询带出今天。README 首图与功能描述随下一次发版再换（下载链接仍是 beta.7 的旧布局）；Windows 验收清单针对 beta.7，保持旧路径。没有在真实账户上看过新布局。阶段 15 的真实数据核对（T15.2）、1.9.0 正式版（T15.5）与发帖暂缓，「额度值多少」方向待聚焦版做出来再定。

- **工作方式（2026-11-03 起，D18 追赶模式）**：快速迭代、大刀阔斧改进，红线不让步。不再按阶段发版，只在有值得给人看的东西时发；分支上的打包试跑与本机 Mac 测试包只在发版前或你想试用时做；原生 smoke 冻结；已有界面的小改动直接做、附截图在节点一并看。差距清单已整理（`work/reports/差距清单 2026-11.md`，不入库），你选定了阶段 12「追上差距」（D19）：节奏行扩到所有平台、Kimi Code 订阅额度（非官方接口）、Gemini CLI / Kimi Code CLI / Qwen Code 本机用量、自动发现本机工具、Claude Code 状态栏显示额度（可选）、Windows 自动更新。Windows 真机验收、README 截图与首发（T11.8 / T11.10 / T11.9）暂缓，阶段 12 之后再定。
- **阶段 12 已全部完成（T12.1–T12.8，2026-11-03）**，都只在 main 上、没有发版。没做真实数据核对的：Kimi Code 订阅、Gemini CLI、Kimi Code CLI、Qwen Code；Windows 上状态栏「开」的路径；Windows 自动更新的完整流程（下载、校验、安装）要等下一次发版后、从包含 T12.8 的版本升级到更新的版本时才能实际验证——1.9.0-beta.6 及更早的版本没有这个功能，要再手动升级一次。
- **阶段 13「接得上、带得走」已全部完成（D20，2026-11-03 – 11-05）**，只在 main、未发版：T13.1 Claude 一步接入（确认后写入 `~/.claude/settings.json` 的 statusLine，可还原）、T13.2 Cline / Kilo Code / Goose / Crush 本机用量（Goose、Crush 为会话级汇总）、T13.3 硅基流动 / 阶跃星辰 / ZenMux、T13.4 导出 CSV、T13.5 命令行读取额度（`tua-status`）。证据都是 ①（合成或官方样例）+ 开发版隔离 smoke，没有真实账户 / 真实数据核对。阶段 12、13 都还没进安装包；Windows 自动更新要发版后才能用上。
- **当前：阶段 14「补齐细节」（D21，2026-11-05 你同意大纲）**：T14.1 Claude Code 会话日志用量（不用启动脚本，与启动脚本来源按请求编号去重）→ T14.2 余额告警阈值（按金额、币种分开）→ T14.3 服务商状态页（默认关闭，先出草图）→ T14.4 英文界面。中间不发版，首发继续暂缓。T14.1 已完成（2026-11-05）：「工具数据源」可添加「Claude Code 会话日志」，不用启动脚本也有逐次回复的 Token。T14.2 已完成：PREFERENCES 里可分别设置人民币 / 美元的余额提醒金额。T14.3 已完成：可选显示 Anthropic / OpenAI / Moonshot / MiniMax 的官方服务状态（默认关闭）。T14.4 已完成：英文界面（跟随系统语言，设置里可切换；所有页面、通知、菜单与对话框都已翻译）。**阶段 14 已全部完成**。2026-11-05 升版 1.9.0-beta.7（Windows 真机验收未做，未达 1.9.0 门槛）：main 推送 CI 与 Release 试跑都已通过，已于同日发布（见第 1 节）。之后是阶段 15。
- **上一阶段：阶段 15「首发」（D22，2026-11-06 你选定；2026-11-19 起 T15.2、T15.5 与发帖暂缓）**：T15.1 清障（偶发失败的测试、lint 警告）→ T15.3 的 Windows 验收清单补齐（交给你，在 beta.7 上验收，与后面并行）→ T15.2 本机真实数据核对 → T15.4 README 定位改版、截图、帖子草稿 → T15.5 达到门槛就发 1.9.0（winget / Scoop 提交随同确认）→ 你发帖。内置单价表、每账户阈值暂缓到首发后看反馈；日报 / 周报不做。1.9.0 门槛的「日常使用一周」按 beta.7 计（最早 11-12），要先在日常用的电脑上装上 beta.7。 T15.1 已完成（2026-11-06）：两项偶发失败的测试按原因修好，ESLint 警告清零。T15.3 的 Windows 验收清单已补到 22 项，交给你。T15.4 的 README 与帖子草稿已更新（2026-11-07），还差你的 Windows 实机截图。T15.2 你决定先放后面，发版节点再问。这台 Mac 的「应用程序」2026-11-06 已换成 1.9.0-beta.7。

- 当前：阶段 11「看得全、装得上」（2026-10-29，D17：公开路线，定位「Windows 优先的中文工具，同时盯多个国内 Coding Plan 与余额账户」；D4 维持，不做 Mac 签名公证与 Homebrew；用户有 Windows 电脑；紧凑位置金额两位小数）。任务 T11.1–T11.10，顺序：T11.1 / T11.2 / T11.3 的浅色、深色草图一起交用户确认 → 等确认期间做 T11.5 测量、T11.6、T11.8 清单、T11.7 的清单文件与签名政策页 → 实现 T11.1 → T11.2 → T11.3 → T11.4 → T11.5 改动 → 用户做 T11.8 → T11.10 的 README 部分 → T11.9（达到门槛发 1.9.0，否则 1.9.0-beta.7）→ 用户发帖。
- 上一阶段：阶段 10「更多平台」（2026-10-28，D16）：T10.1 Kimi 开放平台余额、T10.2 OpenRouter Key 用量与上限、T10.4 已完成，1.9.0-beta.6 已于 2026-10-29 发布；硅基流动（T10.3）暂不做。阶段 8、9 已全部完成；T4.2 暂不做，T7.2、增量一、增量二推迟，刘海悬停面板搁置。
- 菜单栏：首版（T7.3–T7.8）以 1.9.0-beta.1 发布，真机验收后的改进（T7.9–T7.12）与 T4.7 以 1.9.0-beta.2 发布，均在 [安装包仓库](https://github.com/junjunup/TokenUsageAssistant/releases)。真机验收：第 3 项由用户填写；第 12、14、15 项为 ③（Claude 代测）；第 13 项与第 16、17 项的剩余部分待用户。
- GitHub Actions：源码仓库 2026-10-18 公开后恢复运行（此前私有仓库因计费限制无法启动作业）。Release 工作流的 Artifacts 只保留 7 天。T7.5–T7.7 的 Windows 安装包随 T7.8 的 Release 补齐。
