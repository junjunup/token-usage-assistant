# Token 用量助手

**中文** · [English](README.en.md)

**Claude 的限额，近 30 天一共挡了你多久？** 把 Claude Code 的日志文件夹拖进一个网页就知道：被拦了几次、挡了多少小时、是 5 小时上限还是每周上限、都在什么时候。想换更贵的套餐之前，先看看这个。

<a href="https://junjunup.github.io/token-usage-assistant/"><img src="site/og-zh.png" alt="30 天 × 24 小时：红色是被 5 小时上限挡住的时间，黑色是被每周上限挡住的时间（示例数据）" width="760"></a>

<sub>示例数据。红色是被 5 小时上限挡住的时间，黑色是每周上限。</sub>

**[打开网页，看你自己的](https://junjunup.github.io/token-usage-assistant/)**，什么都不用装。目前只在 Mac 上实测过 Chrome 和 Safari 的内核，Firefox、Windows 和 Linux 的浏览器还没测；打不开请[告诉我](https://github.com/junjunup/token-usage-assistant/issues)。

- **不靠用量去猜。** 哪个请求被限额拒绝、那个限额什么时候重置，都是 Claude Code 自己写在你电脑上的记录。
- **不上传。** 日志只在你的浏览器里处理，对话不解析、不保存；网页打开后断了网也能用。
- **次数怎么算。** 同一个上限在重置前不管你重试几遍，只算拦了一次。没写明是哪个上限的记录不计入，只另外报条数。
- **时间怎么算。** 从被拦算到重置；重置前你又用上了的，只算到那时（被拦后 10 分钟内的回复不算，那多半是被拦前发出的）。日志分不出你在等还是在睡觉，所以都算在里面：这是限额挡着的时间，不是你损失的工时。

更习惯终端，或者想装成 Claude Code 插件，见[限额体检](integrations/limit-checkup/README.md)。

## 桌面应用：被拦之前就知道

体检看的是过去。想随时知道还剩多少，用这里的桌面应用（Windows x64、Apple 芯片的 Mac）。

**GLM、Kimi、MiniMax、DeepSeek、Claude、Codex……手上的 AI 编程套餐各剩多少、什么时候重置，放在一个窗口里看。** 哪个快用完，它会发系统通知；不开窗口，也能在 Windows 托盘或 Mac 菜单栏看到还剩多少。对你的账户只读；Key 只加密存在你的电脑上；没有服务器，不收集数据，不调用任何模型。非任何平台的官方客户端。

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/readme/overview-dark.png">
  <img src="docs/readme/overview-light.png" alt="用量总览：10 个账户按剩余最少排序，Claude 的 5 小时窗口只剩 12%，显示为黄色；下面是本机工具今天和近 7 天的 Token（示例数据）" width="900">
</picture>

<sub>截图使用应用内置的示例数据，不是真实账户。</sub>

**[下载安装包](https://github.com/junjunup/TokenUsageAssistant/releases)**：Windows 安装版 / 便携版、macOS DMG / ZIP，附 SHA256 校验。安装与首次打开见 [安装与升级](docs/INSTALL.md)。

当前版本：**1.9.0-beta.9**（开发测试版，未签名、未公证）。更新历史见 [CHANGELOG.md](CHANGELOG.md)。

**装之前先知道**

- **除了 Codex 和 Claude，每个账户都要你自己填 Key。** Codex 通过你电脑上已登录的 Codex 程序查询，Claude 的额度由 Claude Code 交给本机。应用不读浏览器 Cookie，也不读别的应用保存的登录令牌或钥匙串。这比自动读取登录状态的工具多一步，换来的是它碰不到这些东西。也因此，只能靠 Cookie 或别的应用的令牌才能查的账户额度（例如 Cursor、GitHub Copilot）不支持。
- **安装包没有开发者签名。** 系统会提示无法验证发布者，可以用发布页的 `SHA256SUMS.txt` 核对文件，见[代码签名说明](docs/CODE-SIGNING.md)。
- **Windows 版还没有在真机上完整验收过。** 它由 GitHub 上的 Windows 环境构建并自动测试；应用内升级也还没在真机上走过。
- **大部分平台还没用真实账户试过。** 下表写了每一项的验证等级；费用只是按你的单价估算，不是账单。

## 应用能做什么

- **一屏看全部账户**：总览顶部每个账户一格，按剩余最少排序；5 小时 / 每周 / 月度窗口剩余多少、什么时候重置，按量平台的余额（可按人民币 / 美元分别设置提醒金额），都放在一起。最多 20 个账户，各自刷新、各自提醒；可选显示 Anthropic、OpenAI、Moonshot、MiniMax 的官方服务状态。下面紧接着是本机工具今天和近 7 天用了多少 Token，与账户数据分开、不相加；在默认位置找到但还没添加的工具也会列出来。
- **不打开窗口也能瞄一眼**：Windows 托盘的刻度环显示最紧账户的剩余，快用完变黄、用尽变红；鼠标停上去列出各账户的最紧值，左键弹出面板。Mac 菜单栏默认显示你正在用的那一家（Claude、Codex 或 Command Code），也可以固定某个账户，或者总是显示最紧的；点开是同样的面板。两边都有置顶悬浮窗和深浅色主题。
- **本机工具用量**：Codex、Claude Code、Gemini CLI、Kimi Code CLI、Qwen Code、Cline、Kilo Code、Goose、Crush、Zcode、OpenCode、DeepSeek Harness 各用了多少 Token；工具自己记了的，还能按请求、模型、项目细分（Goose、Crush 只有每个会话的累计）；可按自己填的单价估算费用（USD / CNY 分开），明细可导出为 CSV；也可以开启命令行读取额度（`tua-status`，输出 JSON 或文字）。
- **界面语言**：中文与英文（所有页面、系统通知、托盘与菜单、对话框都有英文；平台或工具返回的个别原始说明可能仍是中文），默认跟随系统，可在设置里切换。
- **升级省事**：Windows 安装版在「检查更新」里点「下载并安装」「重启并安装」就能升级，不会自行下载或安装；便携版和 Mac 版只提示有新版本。

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/readme/panel-dark.png">
  <img src="docs/readme/panel-light.png" alt="托盘 / 菜单栏面板：当前账户的额度窗口、节奏提醒和其他账户的剩余（示例数据）" width="320">
</picture>

## 支持的平台与工具

验证等级：**已实测** = 用真实账户或真实数据只读试过；**样例验证** = 只用接口样例或合成数据测试过，还没用真实账户试过。在应用里添加账户时也会看到这个标签。用自己的账户对照过某个平台？欢迎提交[平台验证报告](https://github.com/junjunup/token-usage-assistant/issues/new?template=verification.yml)，只写一致与否、差异在哪里，不要贴 Key 或账户信息。

### 用真实账户或真实数据试过

| 类型 | 名称 | 读取方式 | 验证等级 |
|---|---|---|---|
| 平台额度 | Command Code | 官方用量接口 | 已实测（Windows 与 Mac，真实账户；未与官网逐项核账） |
| 订阅额度 | ChatGPT · Codex | 本机官方 Codex 程序的只读方法 | 已实测（Windows，Pro 账户只读查询；Mac 未测） |
| 订阅额度 | Claude · Claude Code | 终端会话：状态栏（额度）+ 本机 OTLP 组件（用启动脚本打开的会话的用量）；Claude 桌面版：[额度同步模组](integrations/claude-desktop-mod/README.md)（官方实时额度，一行命令安装） | 已实测（Mac，额度与用量同步；桌面版模组在开发会话里实测；未与官网核账） |
| 工具用量 | Zcode | 只读 SQLite 元数据 | 已实测（Windows 真实数据库） |
| 工具用量 | Claude Code 会话日志 | Claude Code 自己写的本机会话文件里每次回复的用量计数（不需要启动脚本，与启动脚本来源按请求编号去重） | 已实测（Mac，本机日志读取；未与官网核账） |

### 只用样例或合成数据测过，还没用真实账户试过

<details>
<summary>展开看全部</summary>

| 类型 | 名称 | 读取方式 | 验证等级 |
|---|---|---|---|
| 平台额度 | GLM Coding Plan（国内 / 国际） | 官方额度接口 | 样例验证 |
| 平台额度 | MiniMax Token Plan（国内 / 国际） | 官方额度接口 | 样例验证 |
| 平台额度 | 火山个人 Agent Plan（北京） | 官方 AFP 额度接口 | 样例验证 |
| 平台额度 | OpenCode Go | 官方用量接口（三个周期的百分比） | 样例验证 |
| 平台额度 | Kimi Code 订阅（国内 / 国际） | **非官方接口**（Kimi 没有公开文档；5 小时、每周、每月百分比） | 样例验证（样例来自第三方工具） |
| 平台额度 | ZenMux 订阅 | 官方管理接口（5 小时、7 天额度比例；需要 Management API Key） | 样例验证 |
| 按量余额 | DeepSeek | 官方余额接口 | 样例验证 |
| 按量余额 | Kimi 开放平台（国内 / 国际） | 官方余额接口 | 样例验证 |
| 按量余额 | Kimi 开放平台 · 组织余额（国内 / 国际） | 官方 Admin API（只读账单权限的 Admin Key） | 样例验证 |
| 按量余额 | 硅基流动（国内 / 国际） | 官方用户信息接口（赠金、充值两项含义按官方示例推断） | 样例验证 |
| 按量余额 | 阶跃星辰（国内） | 官方账户接口（可用余额；Step Plan 套餐额度没有查询接口） | 样例验证 |
| 按量余额 | ZenMux | 官方管理接口（美元余额；需要 Management API Key） | 样例验证 |
| Key 上限与花费 | OpenRouter | 官方 Key 信息接口（这把 Key 的上限、预算、已报告花费） | 样例验证 |
| 工具用量 | OpenCode | 只读 SQLite 元数据 | 样例验证 |
| 工具用量 | Codex | 本机 rollout 文件里的用量快照 | 样例验证 |
| 工具用量 | Gemini CLI | 本机会话文件里每条回复的用量计数（结构取自官方开源代码） | 样例验证 |
| 工具用量 | Kimi Code CLI | 本机会话里每次模型调用的用量记录（结构取自官方开源代码） | 样例验证 |
| 工具用量 | Qwen Code | 本机会话文件里每条回复的用量计数（结构取自官方开源代码） | 样例验证 |
| 工具用量 | Cline | 本机会话文件里每轮对话的用量计数（结构取自官方开源代码） | 样例验证 |
| 工具用量 | Kilo Code | kilo.db 的用量元数据（与 OpenCode 相同结构） | 样例验证 |
| 工具用量 | Goose、Crush | 本机数据库里每个会话的累计用量（会话级汇总，不是请求数） | 样例验证 |
| 工具用量 | DeepSeek Harness | 可选本机插件导出 | 样例验证（另在官方运行时上跑契约测试） |

</details>

编程工具升级后，只要核心用量字段没变就照常统计：应用看的是数据结构，不是版本号；字段有变化时会在来源卡片上提示。每周还会自动检查上游新版本是否兼容（Codex、Harness）。

想要的平台不在表里？请[提 issue](https://github.com/junjunup/token-usage-assistant/issues/new/choose)。

## 隐私

- 只调用固定的**只读**接口（Kimi Code 订阅额度用的是非官方接口，界面会注明；可选的服务商状态页默认关闭）。对话正文、提示词、回复、工具内容不解析、不保存、不导出；第三方数据库只读打开。
- 别的程序的设置只会改一处，而且要你先点确认：「接入所有会话」会把状态栏组件写进 Claude Code 的用户设置（先备份，可以还原）。
- Key 只在应用里由你自己填写，用系统能力加密保存（Windows DPAPI、macOS 钥匙串）。
- 没有服务器、没有遥测；诊断信息由你手动导出，里面没有对话内容和凭据。
- 可选的 Claude 桌面版额度同步模组由你自己安装，只把额度数字、Claude Code 版本、会话编号和会话所在目录发给本机的助手（127.0.0.1），不发到外面。

逐项说明（读什么、存在哪、连哪些地址）见 **[隐私说明](docs/PRIVACY.md)**（中英文）。

## 安装

完整步骤、升级、核对下载文件和常见问题见 **[安装与升级](docs/INSTALL.md)**（中英文）。

- **Windows（x64）**：安装版 `TokenUsageAssistant-Setup-<版本>.exe` 或便携版 `TokenUsageAssistant-Portable-<版本>.exe`，不需要 Node.js。程序未签名（见[代码签名说明](docs/CODE-SIGNING.md)），如果看到「Windows 已保护你的电脑」，点「更多信息 → 仍要运行」。
- **macOS（Apple Silicon，macOS 13+）**：把 DMG 里的「Token 用量助手」拖进「应用程序」。首次打开时弹窗里没有「打开」按钮：关掉提示，到「系统设置 → 隐私与安全性」点「仍要打开」。同一版本只需操作一次；升级后可能弹一次钥匙串授权。

## 使用要点

1. 首次打开有向导，带你连上第一个账户；之后在「账户与设置」添加更多。凭据只在应用内填写，不要发到聊天里。
2. 在「工具数据源」连接本机编程工具；工具在默认位置时应用会提示，由你确认后添加。
3. 在「用量分析」按时间、模型、项目、会话筛选；模型单价可以分别按 USD / CNY 配置。
4. 关闭主窗口后，应用继续留在菜单栏 / 托盘，默认每 60 秒刷新一次（Codex 至少隔 2 分钟；Claude 的额度在你用它时更新）。

## 数据口径

- 缺失显示「—」，不显示 0；`resetAt=0` 显示「未启用」，不编造倒计时。
- 平台额度和工具用量不相加。工具记录默认不归属任何账户，只有你确认过的关联规则才会归属。
- USD 与 CNY 分开，不换汇；余额差不当作消费；本机费用只是按你的单价估算，不是账单。
- 工具采用「已报告用量」：失败或取消的请求如果报告了用量也会计入；缓存和推理子项不重复计入总量。
- 覆盖范围不足时不做对比，也不给出误差率。

更多：[安装与升级](docs/INSTALL.md) · [隐私说明](docs/PRIVACY.md) · [更新记录](CHANGELOG.md) · [参与贡献](CONTRIBUTING.md)（开发环境、项目规则、计划与调研文档）

## 许可与声明

- 本项目以 [MIT 许可证](LICENSE) 开源；安装包中的第三方组件及其许可证见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) 与 [THIRD_PARTY_LICENSES.txt](THIRD_PARTY_LICENSES.txt)。
- 文中提到的平台和工具名称归各自所有者所有，本项目与它们没有隶属或授权关系。
- 安全问题请按 [SECURITY.md](SECURITY.md) 私下报告，不要在公开 issue 里贴 API Key、令牌或账户信息。
