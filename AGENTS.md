# 项目规则（AGENTS.md）

Token 用量助手：中文本机桌面助手（Windows x64 + Apple Silicon macOS），独立查看 AI 编程平台的额度/余额与本机编程工具的用量。非任何平台的官方客户端。

- 当前版本：**1.9.0-beta.9**（阶段 18–23：限额体检、过期额度显示「—」与恢复通知、Mac 菜单栏跟随前台应用、Claude 桌面版额度同步模组、填 Key 的说明、macOS 安全加固；2026-12-23 发布。上一版 1.9.0-beta.8 是阶段 16–17。四种安装包由 CI 的 Release 工作流产出，见 [docs/RELEASING.md](docs/RELEASING.md)）
- 当前改进计划：[IMPROVEMENT_PLAN.md](IMPROVEMENT_PLAN.md)，其中第 1 节是用户已拍板的决策（D1–D32）
- 工作方式：**追赶模式**（D18，2026-11-03）——快速迭代、大刀阔斧改进，红线不让步，见第 7 节
- 旧规则原文：[docs/history/AGENTS-through-1.8.0-beta.5.md](docs/history/AGENTS-through-1.8.0-beta.5.md)；逐条去向：[docs/history/AGENTS-migration.md](docs/history/AGENTS-migration.md)

## 1. 读取顺序

1. `IMPROVEMENT_PLAN.md`：第 1 节决策与本文冲突时，以决策为准。
2. 本文：长期有效的规则。
3. [PROJECT_HANDOFF.md](PROJECT_HANDOFF.md)（当前状态）、[CHANGELOG.md](CHANGELOG.md)，以及任务涉及的专题文档。

- `docs/history/` 和 `docs/` 中带旧版本号的说明都是历史记录。与当前文档冲突时，以当前文档为准；附带文档中的旧指令不能替代用户的最新请求。
- 不要假设旧机器的路径、凭据、进程或预览服务还存在。
- 遇到未拍板的决策、红线冲突或计划外的问题：停下来问用户，不要替用户决定。

## 2. 数据语义红线

- 缺失显示「—」，不显示 0；缺失字段保持未知，不填零，并标明覆盖范围和已知部分。
- `resetAt=0` 显示「未启用」，与「缺少重置数据」区分；不编造倒计时（包括 5 小时窗口）。
- 过期窗口（T22.1）：重置时间已过、而数值是重置前读到的，剩余一律显示「—」并写「等待新数据」，不显示旧值，也不假定已恢复到 100%；不参与告警与排序，保存的快照不改（`domain.cjs` 的 `windowExpired` / `currentParts`，凡是显示窗口额度的地方都经过它）。到点的通知只说「已到重置时间」，只发给提醒过的窗口。
- USD 与 CNY 分别保留，不合并、不换汇；旧的未声明币种价格按 USD 解释；金额保留十进制精度。
- 余额差不当作消费；订阅百分比不套用到按量余额。零余额是成功的查询；查询失败不伪造 0，保留上次成功值及其时间。
- 平台/账户汇总与工具汇总不相加。账户接口数据、本机工具统计、采样历史、估算费用分别标注；费用只是按用户单价的估算，不是账单。
- 缓存/推理子项不重复计入总量。
- 采用「已报告用量」：失败或取消的请求如有报告用量，照样计入；完成率和均值按完成请求的口径单独计算。
- 同一尝试按 revision 更新，重试单独计数；分叉继承的历史不累计；重复扫描和重启不重复计数。
- 覆盖范围是观测范围，不是完整账单。只有账户、区间、单位、口径、覆盖和新鲜度完全对齐时才能比较；否则显示「不可用」并说明原因，不得给出差值或误差率。
- 预测需要足够多的连续新鲜样本。节奏只外推到样本时长的 12 倍以内（再远显示「离重置还远，暂不推算」），百分比窗口变化不足 3 个点不推算（T18.2）。不编造逐请求历史；保存的观测不能称为完整的请求遥测。
- 月度余额与短窗口额度并列展示，并纳入健康度和告警；月度余额耗尽时不得显示为额度充足。

## 3. 账户归属

- 工具记录默认 `accountId:null`，不借用账户的额度、预测或账期。只有用户确认过的有效关联规则（来源 / 时间 / 供应商 / 模型）才能归属。
- 不从当前选中的账户、活动平台或模型名推断归属。
- 多个 Key 可以属于同一个账户：不汇总、不自动归组；核对时只使用用户选定的一个主连接。
- 凭据、组成员、已知平台身份发生变化，或来源被替换时，相关关联失效，待用户重新确认。

## 4. 隐私与只读

- 不读取、不记录、不导出对话正文、提示词、回复、工具内容、原始请求载荷、原始错误文本、原始 stderr 或凭据。日志、诊断包、导出、索引和发布证据同样遵守。
- 第三方 SQLite（Zcode、OpenCode）只读，只投影白名单中的元数据叶子字段。
- 只读：不调用模型生成；不调用任何改变登录状态、购买、修改账户或消耗额度（包括重置额度）的接口；不修改第三方工具的数据库或全局配置。助手只写自己的索引和配置。唯一例外（D20 ②，T13.1）：用户在应用里点确认后，可以把助手的状态栏组件写进 `~/.claude/settings.json` 的 `statusLine`，写前备份、可一键还原、原有 statusLine 串联保留、其他字段原样不动、看不懂的文件不写。Claude 桌面版额度同步模组（T19，用户 2026-11-24 同意）：由用户自己用一行命令装进 Claude（`claude plugin install token-usage-quota-sync --marketplace junjunup/token-usage-assistant`），助手不替用户安装、不改 Claude 的插件配置，只读 Claude 的插件列表里的名字判断是否已安装；模组只把引擎提供给模组的额度窗口交给助手（见第 6 节）。
- 凭据只在应用内由用户在本机配置，不通过聊天传递，不写入日志。连接表单（T21.1，D28 ①）列出该平台只调用的地址——由平台定义里实际构造请求的代码生成（`provider-catalog.cjs` 的 `access`），测试保证与实际请求一致，不手写——以及源码链接、「建议单独新建一把 Key」；官方 Key 页面（只放官方文档写明的地址）是 Key 输入框标签旁的按钮「去 … 创建 Key」（T21.3，用户 2026-11-25：链接藏在说明里找不到）；**不写**「这把 Key 能花钱」「这把凭据花不了钱」这类话（用户 2026-11-25 明确不要）。「粘贴」按钮点击时才由主进程读一次剪贴板；外部链接由主进程按平台定义查地址打开。不从别的工具（CC Switch、Claude Code 设置、环境变量）导入 Key（D28 ③）。
- 菜单栏跟随前台应用（T20.3，D27 ③，macOS）：只用系统应用切换通知里的前台应用标识，以及前台是终端 / 编辑器时它底下进程的可执行文件名（不读命令行参数——里面可能有提示词；不读窗口标题与内容），只在内存里用，不保存、不进日志与诊断包。
- 不开放任意网络地址；本机文件来源只通过原生选择器选择。自动发现（T12.6）只检查各工具默认位置是否存在、不读内容，找到后仍由原生选择器（打开在该位置）让用户确认；总览的本机工具区块也列出「已发现、尚未添加」的工具（T17.1），「不再提示」记在设置 `ignoredFound`（只存工具种类）。
- 真实用户数据、凭据（包括 Windows 凭据）不得进入仓库、产物或测试 fixture。
- 不静默安装或升级第三方工具（例如 Codex）。
- 对外的隐私说明是 [docs/PRIVACY.md](docs/PRIVACY.md)（中英文，T9.4）：新增平台或工具来源、改变读取范围、存储位置或联网行为时同步更新，只写已实现且核实过的事实。

## 5. 平台与存储不变量

- `appId`（`local.commandcode.tokenusageassistant`）、`executableName`、已打包应用的 userData 路径一律不变。Mac 打包版：`~/Library/Application Support/TokenUsageAssistant`；Windows：原 Electron userData。Mac 开发版（未打包）用 `TokenUsageAssistant-Dev` 作为应用名和数据目录，Keychain 条目也随之独立（`platform.cjs` 的 `macDataName`）。Mac 上的 `--smoke-test`（打包版和开发版都是）用 `TokenUsageAssistant-Smoke` 作为应用名（`macSmokeName`），并且自 2026-10-25 起使用 Chromium 的模拟钥匙串（`use-mock-keychain`），**不读写任何真实钥匙串条目**，也就不会弹授权窗；打包版和开发版的条目更不受影响。（以前的 `TokenUsageAssistant-Smoke Safe Storage` 条目已不再使用。）
- 凭据加密：Windows 用 DPAPI，Mac 用 Keychain（Electron safeStorage）。DPAPI 文件绑定当前 Windows 用户，不能作为跨电脑备份。
- 升级时保留账户凭据、设置和窗口位置；配置损坏时不自动覆盖；旧迁移文件（例如 `local-source.json`）保留。
- 不引入新的原生依赖。不覆盖、不删除旧发布产物（统一存放在 `~/Documents/TokenUsageAssistant-releases/`）。其中的 `.app` 一律放在 `apps.noindex/<原目录名>/mac-arm64/` 下，不留在各版本目录里，避免系统按 bundle id 选中旧版（T8.12）；启动打包版一律用完整路径（`open "/Applications/Token 用量助手.app"`）。
- 多账户（最多 20 个）各自加密保存；轮询、缓存、告警相互隔离；支持区域选择和动态额度窗口。
- 某个来源格式异常或失败时，要显式报告并隔离，不能阻断其他来源。

## 6. 平台与工具契约要点

- **Command Code**：`https://api.commandcode.ai` 只读用量查询。
- **GLM / MiniMax / 火山**：固定官方只读额度接口（GLM `/api/monitor/usage/quota/limit`，MiniMax `/v1/token_plan/remains`，火山 `GetAFPUsage` 北京区），支持国内/国际区域。见 [PROVIDER-ADAPTATION-1.3.0](docs/PROVIDER-ADAPTATION-1.3.0.md)。
- **DeepSeek**：固定 HTTPS `GET /user/balance`，Bearer 鉴权，不跟随重定向；保留 `is_available` 和未知字段；`parts.balance` 与额度、工具用量、账单分开。见 [DEEPSEEK-BALANCE-1.6.0](docs/DEEPSEEK-BALANCE-1.6.0.md)。
- **Kimi 开放平台**（T10.1，D16）：固定 HTTPS `GET /v1/users/me/balance`，Bearer 鉴权，不跟随重定向；国内 `api.moonshot.cn` 为 CNY、国际 `api.moonshot.ai` 为 USD（币种由所选站点决定，不换汇，两个站点的 Key 互不通用）。金额是 JSON 数字，按服务端的最短十进制形式转成字符串保存，详情里不四舍五入（紧凑位置按 D17 ④ 两位小数，见第 8 节）；指数形式视为格式不兼容。`available_balance` 是核心字段，代金券、现金余额可选（缺失显示「—」）；现金为负标「欠费」并始终可见；可用余额 ≤ 0 为「不可用于调用」（与 DeepSeek 余额同一规则，琥珀色），不是查询失败。
- **Kimi 开放平台 · 组织余额**（T21.2，D28 ②，平台 `kimi-admin`）：固定 HTTPS `GET /v1/admin/organizations/account`（国内 `api.moonshot.cn` 为 CNY、国际 `api.moonshot.ai` 为 USD，与普通 Key 同站同币种），Bearer 鉴权，用户在组织管理里创建、只给 `billing:read` 的 Admin Key（`sk-admin-`；官方写明 Admin Key 不能调用推理接口；Admin API 为测试阶段，组织需先认证）。`available_balance` 是毫分整数（1 元 / 1 美元 = 100000），按十进制换算、不经浮点，是唯一保存的值；`total_*` 是累计值，不当作余额组成。错误体 `{ error: { … } }` 视为平台失败，原文不显示；403 提示缺少 `billing:read`。
- **OpenRouter**（T10.2，D16 ③）：固定 HTTPS `GET https://openrouter.ai/api/v1/key`，普通 API Key、Bearer 鉴权，不跟随重定向；不调用管理密钥接口。只展示**这把 Key** 的花费上限、预算与已报告花费（USD，UTC 日 / 周一起的周 / 月），不是账户余额也不是账单，与工具用量、其他平台不相加。`limit` 为 null 显示「不限」（不是 0），`limit_reset` / `reset_interval` 为 null 显示「不重置」；`budgets` 里 `key_limit` 一项与 Key 上限是同一个限制，只显示一次，重置时间取它的 `resets_at`（服务端给的，不自行推算）。Key 名称、用户 / 组织 / 工作区编号等身份字段一律不保存。金额按服务端数字的最短十进制形式显示，不四舍五入到一位（紧凑位置按 D17 ④ 两位小数，见第 8 节）。
- **硅基流动 / 阶跃星辰 / ZenMux**（T13.3，D20，依据见 [MORE-PLATFORMS](docs/research/MORE-PLATFORMS.md)）：都是固定 HTTPS GET、Bearer 鉴权、不跟随重定向。硅基流动 `GET /v1/user/info`（国内 `api.siliconflow.cn` 为 CNY、国际 `api.siliconflow.com` 为 USD），`totalBalance` 是核心字段，`balance` / `chargeBalance` 按官方示例推断为赠金 / 充值（界面写明是推断），都是十进制字符串；身份字段不保存。阶跃星辰 `GET https://api.stepfun.com/v1/accounts`，只用 `balance`（JSON 数字）作可用余额，`total_cash_balance` / `total_voucher_balance` 是累计值不当作余额组成；只开国内站（CNY；国际站币种未写明）；后付费账户余额为 0 也视为可调用；Step Plan 额度没有查询接口。ZenMux 用用户创建的 Management API Key：订阅 `GET /api/v1/management/subscription/detail` 只显示 5 小时、7 天窗口（`usage_percentage` 是 0–1 小数，`resets_at` 为 null 时不编造重置时间），每月额度没有实时用量不作窗口；按量余额 `GET /api/v1/management/payg/balance`（USD）是单独的平台条目。小米 MiMo、阿里云百炼 Coding Plan 没有公开的用量接口，不做。
- **检查更新**（T22.3，`desktop/update-check.cjs`）：固定先读安装包仓库的 `github.com/…/releases.atom`（不限流），取不到才用 `api.github.com`；只取版本标签，页面地址由常量拼出；失败 1 小时后重试并在设置里写明，成功后 24 小时一次；不带账户或设备信息、不跟随重定向。
- **导出与命令行**（T13.4、T13.5，D20）：CSV 导出（`desktop/csv-export.cjs`）与用量分析同一套范围、来源、筛选和去重，只含元数据，缺失留空不写 0，费用标币种且为估算，每行写记录单位，公式开头的单元格加撇号。命令行（`desktop/status-snapshot.cjs`、`status-export.cjs`）默认关闭，开启后在数据目录 `cli/` 维护 `status.json` / `status.txt` 与 `tua-status` 命令（只打印这两个文件）；顺序与告警用菜单栏规则，缺失为 null，金额为原始十进制字符串带币种，不含凭据与身份；值变化或每分钟才重写；关闭即删除；不开本机 HTTP 服务（D20 ③），smoke 模式不写。
- **非官方接口（D19 ②，2026-11-03）**：没有官方文档、但被多个第三方项目使用的只读接口可以接入，条件：只用用户在本应用里填写的凭据；只读；界面与 PRIVACY 写明「非官方接口」；按结构契约读取，字段变化时显示「格式不兼容」，不猜；验证等级先标「样例验证」。不因此读取别的应用的凭据或浏览器 Cookie。首个适用：Kimi Code 订阅（T12.2）。
- **Kimi Code 订阅**（T12.2，D19 ②，非官方接口）：固定 HTTPS `GET /coding/v1/usages`，国内 `api.kimi.com`、国际 `api.kimi.ai`，用户在本应用里填的 Kimi Code API Key（不是开放平台的 Key），Bearer 鉴权，不跟随重定向。认两种结构：`usages` 比例池（`limit_5h` / `limit_7d` / `limit_month_total` 的 `used_ratio` 与 `reset_time`）和旧的计数（`usage` 为每周、`limits[]` 带窗口时长）；比例池优先，计数只补比例池没有的窗口。数字可以是 JSON 数字或纯数字字符串，重置时间可以是带时区的 ISO 或纪元秒，缺失显示「—」不编造；至少解出一个窗口，否则「格式不兼容」。只显示百分比，不换算次数或 Token；每月总额度与 Kimi 其他功能共用。界面、README、PRIVACY 都写明「非官方接口」。依据见 [KIMI-CODE](docs/research/KIMI-CODE.md)。
- **OpenCode Go**：固定 HTTPS `GET /zen/go/v1/usage`，Bearer 鉴权，不跟随重定向，不调用推理。只展示服务端给出的三个百分比和重置时间，不编造余额、金额额度或续费日；舍入为 0 不能说明滚动窗口的起点。Zen / Black / 企业版查询不可用，不得暗示支持全部套餐。见 [OPENCODE-1.8.0-beta.5](docs/OPENCODE-1.8.0-beta.5.md)。
- **Codex 订阅**：只读 app-server 方法白名单：`initialize`、`initialized`、`account/read`、`account/rateLimits/read`。选定程序前只做初始化预检；保留用户所选配置；可直接选择 `Codex.app` 的 `Resources/codex`。区分进程、协议、登录、阶段超时四类失败，不暴露 stderr；不声称支持旧版 CLI 协议。
- **Codex 连接发现**：已保存的位置、`CODEX_HOME`、默认 `~/.codex`。只有一个时直接连接，多个时在应用内选择，手动选择作为回退；更新一个已丢失的保存位置时，不得静默改绑到另一个账户。见 [CONNECTION-UX-1.5.1](docs/CONNECTION-UX-1.5.1.md)、[MAC-TRIAL-1.8.0-beta.2](docs/MAC-TRIAL-1.8.0-beta.2.md)。
- **Codex rollout**：元数据快照不是请求数，请求状态未知。按结构契约读取（T9.13，D15）：任何版本只要核心计数（`input_tokens`、`output_tokens`、`total_tokens`）齐全且都是非负整数就读取，版本号只作记录；缓存与推理计数是可选字段，缺失显示「—」并标「部分字段缺失」；核心字段改名、缺失或类型不对一律拒绝（格式不兼容）。
- **Claude**：额度来自 statusLine，`context_window` 不是总消耗；按结构契约读取（T9.13，D15）：任何版本只要至少一个已知窗口（5 小时 / 每周）字段齐全就读取，有窗口但都不认识视为格式不兼容、保留原额度；没有任何窗口表示当前没有套餐额度、清空窗口。OTLP 请求事件的输入、输出是核心字段，缓存计数可选。OTLP 本地组件只监听回环地址，只采集启用之后的数据，覆盖缺口要明示。状态栏显示额度（T12.7，D19 ④，方案 C，默认关闭）：组件在 `/quota` 的回复里带回主进程算好的一行（本会话 5h / 7d 中更紧的一个 + 按菜单栏规则最紧的其他账户），脚本只打印不含控制字符、不超过 200 字的单行，否则照旧显示采集状态。组件就绪和首次额度同步是两个独立状态。一步接入（T13.1，D20 ②）：用户确认后把同一个组件写进 Claude Code 用户设置的 `statusLine`（`desktop/claude-config.cjs`），按组件路径识别自己的条目；原有命令写进我们的 statusLine 命令里由组件串联运行，助手连同数据目录被删除后照常单独运行（Mac，T18.3；Windows 已有自定义状态栏时拒绝接入）；Mac 的状态栏组件与启动脚本是系统自带的 sh + curl（T18.3）：状态栏输入原样经回环地址交给助手、由助手按白名单投影，令牌从文件读、不出现在进程列表，应用的二进制不再以 Node 身份运行；只写 statusLine、不写遥测设置，逐请求明细仍靠启动脚本；接入后助手离线时组件不输出任何东西。Claude 桌面版的 Code 标签不运行自定义 statusLine（2026-11-24 实测 2.1.330），桌面版会话的额度来自额度同步模组（`integrations/claude-desktop-mod`，T19.1）：模组在引擎的 `session.measure` 事件里取 `rateLimits`（`five_hour` / `seven_day` 的 `percentUsed` 与 `resetsAt`，引擎从 Claude 的回复里读出，原样不改），连同 Claude Code 版本、会话编号、会话目录经回环地址 POST 到采集端口的 `/quota`（带令牌）；没有重置时间的窗口与未知种类不发；助手没在运行时什么也不做。额度只用这些真实数值，**不估算、不推算**（用户 2026-11-24：杜绝额度估算）。见 [SUBSCRIPTIONS-1.5.0](docs/SUBSCRIPTIONS-1.5.0.md)、[模组说明](integrations/claude-desktop-mod/README.md)。
- 额度查询成功时，不因缺少工具日志或来源添加失败而显示失败；不重新启用用户已禁用的来源。
- **Zcode**：只读白名单 SQLite 投影；多个副本身份重叠时只做保守的暂停合并，不猜测哪份最新。见 [TOOL-SOURCES-1.4.0](docs/TOOL-SOURCES-1.4.0.md)。
- **OpenCode 数据库**：优先使用 step 记录，排除旧版镜像和会话创建之前的历史。
- **跟随上游（D15，2026-10-27；T9.13–T9.15 已实现）**：本机工具数据的可信度按结构契约判断（核心字段 / 可选字段；关系不一致按记录标 `invalidUsage`，不丢记录），三档状态：正常 / 部分字段缺失 / 格式不兼容；不再按版本号贴「版本未验证」。每个来源只记用量计数的字段名（T9.14，不含值，含正文或凭据意味的名字一律不记），字段集合变化时在来源卡片上提示 14 天，并写进诊断信息。契约在 `desktop/upstream-contracts.cjs`，依据见 [UPSTREAM-CONTRACTS](docs/research/UPSTREAM-CONTRACTS.md)。各工具代码里的「已复核版本」列表只决定每周检查（T9.1）把哪些新版本交给兼容性检查（T9.15，`scripts/upstream-compat.cjs`：Codex 比对官方协议定义、Harness 在官方运行时上跑运行时测试、Claude 无可机读定义只能如实写明；只在临时目录安装官方包，`--ignore-scripts`，不登录、不调用模型）。
- **Gemini CLI**（T12.3，D19）：只读 `~/.gemini/tmp/<项目哈希>/chats/**/session-*.jsonl`（及旧的 `.json`），结构取自官方源码 `chatRecordingTypes.ts`。只投影白名单叶子（会话 `sessionId` / `startTime`，消息 `id` / `timestamp` / `type` / `model` / `tokens`），正文、思考、工具调用不解码。`tokens` 的 `input` / `output` / `total` 是核心字段，`cached` / `thoughts` / `tool` 可选；入库时 output = candidates + thoughts、reasoning = thoughts、read = cached（Gemini 的 total 已含思考与工具提示，不重复计）。同一消息 id 以最后一次写入为准；回退（`$rewindTo`）掉的回复照样计入（已报告用量）；恢复会话复制的消息按（会话, 消息 id）只算一次。
- **Kimi Code CLI**（T12.4，D19）：只读 `~/.kimi-code/sessions/**/wire.jsonl` 里的 `usage.record`（结构取自官方源码 agent-core-v2 `agent/usage/usageOps.ts`，每次模型调用一条增量），只投影 `type` / `time` / `agentId` / `model` / `usage` 的四个计数，不读 `usage.raw` 与对话。`inputOther` / `output` / `inputCacheCreation` 与 `agentId`、`model` 是核心字段，`inputCacheRead` 可选；input = 三项输入之和，`inputCacheRead` 缺失时输入总量未知（与 Kimi Code 自己的口径一致）。撤销的调用照样计入；分叉会话复制的记录按（agent, 时间, 模型, 计数）只算一次；没有时间的记录跳过并提示。工具种类叫 `kimi-code-cli`，与平台 `kimi-code`（订阅额度）区分。
- **Qwen Code**（T12.5，D19）：只读 `~/.qwen/projects/*/chats/*.jsonl`（旧版 `~/.qwen/tmp/*/chats/`），结构取自官方源码 `chatRecordingService.ts` 的 `ChatRecord`。只投影 `uuid` / `sessionId` / `timestamp` / `type` / `model` / `usageMetadata` 的计数（Gemini API 字段名）；`promptTokenCount` / `candidatesTokenCount` / `totalTokenCount` 是核心字段，缓存、思考、工具提示可选；入库口径同 Gemini CLI（output = candidates + thoughts、reasoning = thoughts）。`/branch` 原样复制的回复按 uuid 只算一次，回退保留的回复照样计入。
- **Cline / Kilo Code / Goose / Crush**（T13.2，D20，依据见 [MORE-TOOLS](docs/research/MORE-TOOLS.md)）：Cline 只读 SDK 存储 `~/.cline/data/sessions/<id>/<id>.messages.json`（官方 `messages-contract-v1`），每轮最后一条回复的 `metrics.inputTokens` / `outputTokens` 是核心字段，按 Cline 报告的输入记录；输入是否含缓存因服务商而异，缓存读写不计入（「—」）；一行是一轮不是一次请求；分叉按消息 id 只算一次；旧版 `ui_messages.json` 不读（计数和提示内容在同一个字符串里）。Kilo Code 的 `kilo.db` 与 OpenCode 同结构，复用 OpenCode 读取器（`tool: 'kilo'`）。Goose（`sessions.db` 的 `accumulated_*`）与 Crush（项目的 `.crush/crush.db`，只取顶层会话）只有**会话级汇总**（D20 ④，用户 2026-11-05 同意）：每个会话一行、按最后更新时间计、界面标「会话级汇总，不是请求数」；Crush 每个项目由用户用原生选择器单独添加，不顺着它的项目清单读别处。Roo Code（仓库已归档）、Copilot CLI、Grok Build、MiniMax Code、Cursor 不做。
- **Claude Code 会话日志**（T14.1，D21 ②）：工具种类 `claude-code-logs`（记录仍是 `tool: 'claude-code'`，provenance `claude-code/session-log`），只读 `~/.claude/projects/**/*.jsonl` 里 `assistant` 行的 `message.usage`、`message.id` / `model`、`requestId`、`sessionId`、`timestamp`，正文、思考、工具内容、cwd、分支不解码。`input_tokens` / `output_tokens` 是核心字段，缓存读写与 `output_tokens_details.thinking_tokens` 可选；input = 输入 + 缓存读 + 缓存写（与 OTLP 口径一致），reasoning 是 output 的子集。同一回复的多行按（消息编号, 请求编号）只算一次、取计数最大的一行、时间取第一行；恢复 / 分叉复制的记录同样只算一次；`<synthetic>` 与 API 错误占位跳过。与启动脚本（OTLP）来源同时启用时按请求编号去掉重复；OTLP 记录没有上游请求编号且与日志同一会话时，日志来源暂停合并（`overlap`），不重复计算。
- **服务商状态页**（T14.3，D21 ③，设置 `providerStatus` 默认关闭）：`desktop/provider-status.cjs` 固定四个地址（Anthropic `status.claude.com`、OpenAI `status.openai.com`、Moonshot `status.moonshot.cn`、MiniMax `status.minimax.io`），只对已连接的这些平台每 5 分钟 GET 一次 `/api/v2/status.json`，不带凭据、不跟随重定向、15 秒超时、64 KB 上限；只认 `status.indicator` 五个值，文字由助手给出；失败保留上次结果与时间，从没成功过显示「—」；关闭即停止并清空。只作提示：不影响额度、余额、告警颜色和菜单栏。smoke 不联网。Kimi Code 订阅不显示 Moonshot 状态。依据见 [PROVIDER-STATUS](docs/research/PROVIDER-STATUS.md)。
- **限额体检**（T23.1，D30，`integrations/limit-checkup`，不进安装包）：单文件、无依赖的 Node 脚本，也是仓库 marketplace 里的 Claude Code 插件 `limit-checkup`。只数 Claude Code 会话日志里 `assistant` 行顶层的 `quotaLimits`（`status: rejected`，含 `rateLimitType` 与 `resetsAt`）；同一上限在同一次重置前只算一次；时间（T24.1）从被拦算到重置，重置前 Claude 又有回复的只算到那时（被拦后 10 分钟内的回复不算，可能是被拦前发出的），两个上限重叠的时间只算一遍，并写明分不出用户当时想不想用；没写明窗口的 `rate_limit` 记录只披露条数、不计入。只陈述事实，不估算、不给升降档建议；对话正文不解析、不保存（对外就这么写，不写「不读」：要逐行读过文件才找得到这几个字段）；脚本里不得出现写文件或联网的代码（测试会查）。一条记录最多解码五个字段（`type`、`timestamp`、`error`、`quotaLimits`，以及只看有没有的 `requestId`）。说明与网页里的下载命令固定到一个提交并给出 SHA-256：改了脚本先提交，再跑 `node scripts/pin-checkup.mjs`，然后提交说明（测试会查哈希与示例输出；改了报告文字，说明里的示例要重新生成）。不做 Codex：它的拒绝记录没有公开样本，7 天前的日志会压缩成 `.zst`。
- **网页**（T23.6，D31，`site/`，不进安装包）：静态页面，`pnpm run build:site` 构建、`pages.yml` 部署到 GitHub Pages。计数用 `limit-checkup.cjs` 同一个文件；日志只在浏览器里读，`history.jsonl` 不打开；页面与演示的安全策略都是 `connect-src 'none'`，`site/` 里不得出现联网或存储的代码（测试会查）；没有日志的日子画成空格子；不认识的上限类型不叫「每周上限」（`isOther`）；不加统计、不引外部资源；演示只有示例数据、不能填 Key。网页与 README 都先讲限额体检（「挡了你多久」），应用放第二（「被拦之前就知道」）；首页只承诺核对过的，没和真实账户核对过的平台单独列一张表；每一句都要能在代码、测试或核实记录里找到依据，改了行为先改这里的话（D32）。
- **Harness**：已验证 `0.1.7-rc.1`、`0.2.1-rc.2`（T8.13，2026-10-26 用户决定）/ session format 4 / JSONL schema 1。其他版本的运行时只有每个事件都符合已知结构才导出，记录写明实际版本（T9.13 起助手不再按版本贴标签）；字段改名、缺失或未知结束原因一律停止导出，不猜测。导出器 1.5.0 沿用 1.4.0 建立的来源身份。可选插件只导出启用后的白名单元数据，不含历史、正文、工具内容、凭据，也不代理请求。见 [插件说明](integrations/deepseek-harness/README.md)。

## 7. 交付与验证（追赶模式：D18）

产品还在追赶市面同类软件、没有用户量，流程按「快速迭代、大刀阔斧改进」执行（D18，2026-11-03）。第 2–6 节的红线与不变量、CI 通过、测试数只增不减、证据分级如实，**不因追赶而放松**；省下的是只有成熟产品才需要的仪式。

- **每个任务**：按改进计划第 0.2 节，开独立分支 `task/<ID>-<简短名>`，用 `--no-ff` 合并（便于单独回滚）。本机跑 `pnpm run test:desktop`、lint、typecheck；改到界面或主进程时，开发版再跑一次隔离原生 smoke（约 1 分钟，见第 9 节）。推送后等 CI 两个平台通过。不放宽断言。
- **不再每个任务都做的**：
  - 分支上的 Release 打包试跑：只在发版前做，以及改了打包配置、Electron、原生 smoke 本身或打包工具链依赖时做。
  - 本机 Mac 测试包（取代 D1）：用户想试用时才出，文件名加 `-dev.<短 commit>`。
- **原生 smoke 冻结**：不再新增段落；现有检查被改动弄坏时修好它。新功能靠单元 / 契约测试和开发版截图保证。
- **发版**：不按阶段发版，只在有值得给人看的东西时发（首发、一次大改之后）；平时只在 main 上推进，版本号只在发版时改。发版走完整流程（升级验证 profile、Release、存档核对、Publish，见 [docs/RELEASING.md](docs/RELEASING.md)），按 D13 每个版本只确认一次。当前：1.9.0-beta.9 已发（2026-12-23，阶段 18–23；Windows 真机验收未做，未达 1.9.0 门槛）；达到门槛（D17 加入 Windows 真机验收）后发 1.9.0 正式版并首发。历次版本见 [CHANGELOG.md](CHANGELOG.md)。
- **出包核对**：包内版本和代码必须与源码一致；只改了源码，不得称为已交付。Windows 包由 CI 产出，没在真机上装过的不写成「已验证」。
- **Mac 包**：本机 electron-builder 构建 `.app` + DMG/ZIP（arm64、hardened runtime、entitlements、不公证）。
  - 签名一律 ad-hoc。2026-10-25 试过用户的自签名证书：钥匙串的分区表对没有 Apple 团队 ID 的程序仍按每次构建的哈希记录，换证书后每个新包照样弹授权，已撤回。装新版本时正式条目弹一次授权，属于 D4 的已知限制。
  - 必须通过：`codesign --verify --deep --strict`；Electron fuses 与 `electron-builder.yml` 一致（T9.2，`scripts/fuses.cjs`；T18.3 起 `RunAsNode` 也关闭，任何进程都不能借应用的二进制运行脚本）；打包后的原生 smoke 结果 `ok`。
  - `spctl` 预期为 rejected，如实记录，不算通过。
- **D4（暂不购买 Apple Developer 账号）带来的限制**：
  - 首次打开要到「系统设置 → 隐私与安全性」点「仍要打开」。2026-10-25 在 macOS 15.7.9 实测：弹窗里没有「打开」按钮，「右键 → 打开」不能放行（H3）。
  - 只能消除「已损坏」提示，不能消除「无法验证开发者」提示。
  - 覆盖升级后可能弹出 Keychain 授权；Mac 不做自动更新。
  - 不引导用户关闭 Gatekeeper。
- **依赖**：进安装包的依赖（Electron 与 `dependencies`）选发布满两周的确定版本，安全修复可由用户决定破例（先例 D12 ①）。开发与构建期依赖不受「满两周」限制，pnpm 拦截时加进 `pnpm-workspace.yaml` 的 `minimumReleaseAgeExclude` 并注明原因；仍用精确版本与锁文件。
- **执行记录**：改进计划第 6 节每个任务一行，只写做了什么、合并 commit、测试数、证据等级、遗留，不写过程；运行号只写推送后的 CI，发版时写全。
- **确认分三档（D13）**：
  - 第一档：内部可撤回的步骤直接做完，接着做下一个任务。
  - 第二档：界面截图与公开发版攒到节点一次确认。每个版本只确认一次，确认后由执行模型完成打标签之后的全部步骤。
  - 第三档：只能用户亲手做的事，记进 PROJECT_HANDOFF「需要你亲手做的事」，在节点一次交出。
  - 遇到红线冲突、范围变化、计划外失败时，仍立即停下来问。
  - 制定新计划或新阶段时，先在会话里给简短大纲和待定问题，用户同意后才写进改进计划（D14 ⑥）。
- 有意义的决策变化要同步更新 `PROJECT_HANDOFF.md`（只写当前快照）和 `CHANGELOG.md`（只写用户能感知的变化）。
- README 截图来自预览场景 `?desktop-preview=showcase`（T23.2，示例数据；中英文、深浅色各一套，在 `docs/readme/`），界面变了就重拍。
- `README.md` 与 `README.en.md` 同结构（T9.8，D14）：改中文 README 时在同一个任务里同步英文版；英文版写明界面跟随系统语言（中文或英文，T14.4）。

## 8. UI 规则

- 保持已批准的刻度环 Logo（母版为 `desktop/assets/brand-mark.svg`）和现有 UI 风格：白底、细线、Geist / Geist Mono、分段绿色额度条、紫色 Token 强调、深浅色主题（参考 commandcode.ai 用量页）。不改名，不替换功能图标；页面结构按 D23（2026-11-19）重排过一次，之后不再随意重做。
- 界面改动（D10，D18 调整）：新页面和新的视觉元素（新卡片类型、图标、品牌、配色）先出浅色和深色的截图或草图，用户确认后才能实现和合并；已有界面上的小改动（文案、排列、间距、复用现有组件）直接实现，做完附浅色和深色截图，攒到节点一并给用户看，不满意再改。从用户选定的 mock 实现时，以 mock 为准。
- 界面代码放在 `src/`；`dist/client` 由构建生成；`src/generated` 由 `scripts/prepare-analytics-preview.mjs` 生成，要改就改 `desktop/` 下对应的纯模块。
- 已定交互：左侧导航和标题栏固定，只有主内容滚动；所有下拉菜单用统一的自定义组件，可键盘操作，不出现系统原生 select；悬浮窗默认紧凑，点击展开；悬浮窗开关放在总览；优先展示 5 小时/每周剩余额度和重置时间，Token 与费用分开。
- 主界面结构（T16.1–T16.2，D23，2026-11-19 用户确认实现截图，见 [docs/design/T16-focus/](docs/design/T16-focus/)）：侧栏只有三项——总览（ChartBar）/ 用量分析（SquaresFour）/ 设置（GearSix，提示文字仍为「账户与设置」），底部是深浅色切换与统计口径说明；深浅色只在侧栏切换。用量分析顶部是标签「本机工具 / 账户统计 / 数据覆盖」（T17.4；标签值 `local` / `account` / `reconciliation` 兼作 `data-tab`，不得与设置的标签重名），账户选择器只在「账户统计」出现。设置分五个标签：账户（T17.3 起为账户列表：名称、平台与站点、状态、上次成功时间，每行「编辑」（Key 失效时为「重新连接」）与「移除」，连接表单在所编辑的行下方或「添加账户」下方展开，不再有「当前账户」「连接操作」下拉）/ 本机工具（工具数据源）/ 提醒（额度提醒、窗口阈值、余额提醒金额、测试通知）/ 外观与系统（悬浮窗、开机启动、检查更新、自动刷新、语言、菜单栏或托盘子组）/ 高级（Claude 状态栏、命令行、服务商状态、导出诊断，以及默认折叠的「账户关联」）；别处的「去设置」链接打开它所指的标签（`openSettings(tab, id)`）；有待重新确认的关联时「高级」标签上显示数字。总览从上到下：全部账户卡片（一个账户起就显示，带「管理账户」）→ 本机工具用量（今天与近 7 天的已报告 Token、按来源列出，写明「本机工具统计，不与上面的账户相加」；用一次 7 天查询，`aggregateTools` 带出 `today`，因为本机工具查询一次只跑一个，两次会互相取消）→ 账户详情（标题写明当前账户）；总览上不再有账户切换条。外围功能收进「高级」，不删除（D23 ⑥）。阶段 17（D24，实现截图 [docs/design/T17.3-account-list/](docs/design/T17.3-account-list/)、[docs/design/T17.4-T17.6/](docs/design/T17.4-T17.6/)）：账户卡片与面板区分「需要重新连接」（`auth-error`，红字、数值变灰）、「连接中断 · 上次的值」与「上次的值」（T17.2）；账户详情的状态说明收进 ⓘ，需要用户操作的不折叠，主窗口里节奏不可用时写「暂无预测」+ ⓘ（T17.5）；标题栏用界面语言写页名、没有 DESKTOP 标签，页头没有宣传语与「返回总览」，「打开官方平台」在账户详情标题旁，「显示悬浮窗」是普通按钮（T17.6）。启动脚本来源（`claude-code`）显示为「Claude Code（启动脚本）」，与会话日志区分（T17.1）。账户列表读不出来（`credentialIssue`，Mac 上多为钥匙串未授权新版本）时，总览在账户卡片位置写明原因与「重新读取」，不显示「连接账户」横幅，添加入口隐藏（T17.8）。
- 回归保护：悬浮窗收起后回到原来的底边（1.4.1）；侧栏品牌按钮零内边距，Logo 居中；Windows 窗口使用多尺寸 ICO，并显式设置任务栏信息，指向稳定启动器或安装后的 EXE；Mac 打包版以 bundle 内的 icns 为准（Dock 图标覆盖只在开发版生效）。
- 品牌或图标改动，必须验证渲染后的 SVG/路径中心，以及最终包中系统返回的原生窗口图标；只提取 EXE 资源不够。
- 说明文字（T6.3，2026-10-25 用户确认）：超过约 40 字的状态说明用「一行结论 + ⓘ 详情」（`src/Disclosure.jsx`），默认收起、不记忆；需要用户操作的提示、错误信息、需要确认的文字和本身就是详情的弹窗不折叠。后端说明分成 `note` / `noteDetail`、`message` / `messageDetail` 两个字段。
- 百分比写明含义（T22.4）：总览卡片与面板各行的窗口百分比旁标「剩余」；点账户卡片（包括当前账户）滚到账户详情，系统要求减少动态效果时直接跳转。
- 界面语言（T14.4，D21 ④）：源码里的界面文字仍写中文，显示时经 `src/i18n.js` 的 `t()`；英文在 `src/i18n-en.js`，按中文原文为键，动态文字（共享模块拼出的重置时间、窗口名、节奏）按模式翻译，以「 · 」分隔的标签逐段翻译；没有英文的原样显示中文，不机翻。设置 `language`：`system`（默认；中文系统为中文，其他为英文）/ `zh` / `en`。全部页面已翻译；主进程的通知、托盘菜单与 Mac 应用菜单、原生对话框、托盘提示和 Claude 状态栏用 `desktop/i18n-main.cjs` 的 `tm()`（同一语言设置，切换语言时重建菜单）；主进程报给界面的错误和提示仍写中文，由界面 `t()` 翻译，多句说明逐句翻译。界面里不得有局部变量叫 `t`（测试会查）。账户名、平台返回的原始数据不翻译。新增界面文字时在 `i18n-en.js` 补英文（`tests/i18n.test.cjs` 会检查已翻译页面）。原生 smoke 固定以中文运行。
- 用户给出持久的设计反馈或决定时，记录在本节。
- Mac 菜单栏（2026-10-18 起）：收纳态是菜单栏状态图标（默认 ②「刻度环 + 一个数值」，平时单色、告警按程度变黄 / 红），左键弹出面板、右键原生菜单；面板宽 360pt、跟随应用主题，三格只显示账户接口数据，面板内切换账户不影响主窗口。细节与已批准的偏差见 [docs/island-1.9.0-design/HANDOFF.md](docs/island-1.9.0-design/HANDOFF.md) §3、§4。设置在「设置 → 外观与系统」的「菜单栏图标与面板」子组（仅 Mac，T7.7）：图标形态、菜单栏显示用量、告警时变色、面板截屏与共享保护；图标被系统藏到刘海后面时只提示，不自动切换形态。菜单栏显示哪个账户（T20.2–T20.3，D27，2026-11-25 用户确认草图并要求默认跟随前台应用，实现截图 `work/t20/`）：设置 `menubarAccount`，默认 `foreground`（跟随前台应用，只在 Mac 上有效）/ `auto`（剩余最少）/ 账户编号（固定，账户被移除后按默认处理）；跟随时 Claude 桌面版 → Claude、Codex 应用（`com.openai.codex`）→ Codex、Command Code 应用 → Command Code，终端与编辑器底下只有 `claude` 或只有 `codex` 时切到对应平台，同平台多个账户取最紧的，分不清或切到其他应用时保持上一个，还没有对应应用在前台时与 `auto` 相同；面板默认打开同一个账户；告警通知不受影响；设置行在「菜单栏图标与面板」第一行，下面写明现在跟随的是哪个应用与对应关系。已取消的套餐（T20.1，D27 ①：Command Code 订阅接口明确没有有效订阅，且月度 / 购买 / 免费余额都为 0）显示「未订阅」，灰色、不告警，在菜单栏、面板、总览、托盘里都排在所有账户之后；订阅查询失败不算未订阅。同一账户内图标先显示额度窗口（5 小时 / 每周等），月度余额不参与「剩余最少」的比较；没有可用窗口时才显示金额；余额告警比窗口更严重时显示余额（T7.9，2026-10-18 用户决定）；面板账户标签用同一规则（T7.11）。金额在菜单栏图标、面板账户标签、悬浮窗与总览的「全部账户」里按 D17 ④ 显示：两位小数（十进制逐位四舍五入，不经浮点），不足 0.01 的非零金额显示「<0.01」，不显示「0.00」；面板的余额行、主窗口详情与存储保留服务端给出的全部位数（T11.3，`balance-domain.cjs` 的 `compactAmount`）。服务商状态（T14.3，2026-11-05 用户按草图确认，设计稿 [docs/design/T14.3-provider-status/](docs/design/T14.3-provider-status/)）：开启后显示在账户详情顶部账户行的右侧（「<公司> 官方状态：<状态> · N 分钟前查询 · 状态页 ↗」），绿 / 琥珀 / 红 / 中性四色，没有状态页的平台照旧显示原来的文字。余额提醒金额（T14.2，D21）：设置 `balanceThresholdCNY` / `balanceThresholdUSD`（十进制字符串，最多两位小数，空 = 不提醒，默认空），只和同币种比较、不换汇，按十进制逐位比较（`belowAmount`）；低于时与「不可用于调用」同为琥珀色，参与菜单栏 / 托盘、面板、总览、命令行快照的排序，每次跌破通知一次；余额缺失不算低于；诊断信息只写是否设置、不写金额。
- 一眼看全（T11.1–T11.3，2026-10-30 用户选定草图方案 A，设计稿 [docs/design/T11-glance/](docs/design/T11-glance/)）：总览顶部是「ALL ACCOUNTS / 全部账户」卡片网格（T16.2 起一个账户也显示），快用完的在前（与菜单栏图标同一规则：告警的在前，红先于黄、同级先看谁先重置，其余按窗口剩余最少；对外不写「按剩余最少排序」），点卡片切换当前账户，下面的单账户详情不变；有两个及以上账户时，悬浮窗收起时只显示最紧的账户，展开后列出全部账户。Windows 托盘图标只画刻度环、不画数字，告警时整环着色（低于阈值带黄、用尽全红、没有数据只有灰环）；面板里平台不提供的格子折叠，胶囊金额两位小数（D17 ④），最紧的窗口总在列表里；节奏行只给 Command Code（D17 不新增预测算法）。Windows 托盘（T11.2）：左键弹出与 Mac 相同的面板，贴着托盘所在的任务栏边、在工作区内、不带箭头（`desktop/panel-placement.cjs`）；双击打开主窗口，右键菜单不变；悬停提示按菜单栏同一规则列出各账户的最紧值，不超过 127 个字符，放不下的写「另 N 个账户」；设置在「设置 → 外观与系统」的「托盘图标与面板」子组（没有图标形态，其余三项同 Mac）；总览顶部的固定到任务栏说明点「知道了」后不再出现（`trayPinHint`），只给说明，不改系统设置。
- 首次启动向导与设置分区（T11.4，2026-10-31 用户确认草图，设计稿 [docs/design/T11.4-onboarding/](docs/design/T11.4-onboarding/)）：只在没有任何账户和工具来源、账户列表可读、且用户没有完成或跳过过（设置 `setupWizard`）时出现在总览（`desktop/onboarding.cjs`）；打开后一直保持到完成或跳过，中途连上账户不关闭；第 2 步就是设置页的连接表单（向导模式，只能新建连接）；Windows 完成第 4 步时一并收起总览的固定说明。「计费账户归组 / 工具记录关联」在「设置 → 高级」里默认折叠的「账户关联」区（T16.1 前是设置页底部的「高级」区），不记忆展开状态；有需要重新确认的归组或规则（或关联数据有问题）时自动展开并在标题上写明几项，「高级」标签上也显示数字（需要用户操作的提示不折叠）；从数据覆盖页点「管理账户关联」时直接展开。

## 9. 测试规则

- 证据三级：①合成契约测试；②打包原生 smoke（隔离样例）；③真实账户或真机验收。没做过 ③ 的，不得写成「已验证」。Claude 用 computer use 在用户 Mac、真实账户上实测的结果也计为 ③，统一标注「③（Claude 代测）」；需要用户亲自操作的项（改系统设置、输入密码、外接屏、锁屏等）仍由用户做（D12 ②）。某个平台的真实观察不能证明其他平台（例如 Codex 的只读观察不证明 Claude 核账）。
- 不做长时间稳定性/soak 测试（用户已叫停）；加速的短时运行不能当作两小时 soak。
- `--smoke-test` 必须配新建的隔离 `--test-directory`；迁移和升级验证只能指向隔离目录，不得指向真实 userData。
- 原生 smoke 冻结（D18）：不再新增段落，只修被改动弄坏的检查；开发版运行方法：先 `pnpm run build`，再 `electron . --smoke-test --test-directory=<新建的临时目录>`，结果在该目录的 `smoke-result.json`。
- Mac 开发版（`pnpm run desktop`）自 T3.1 起使用独立的数据目录和 Keychain 条目，可以直接用于启动验收；打包版和 smoke 仍按上一条使用隔离目录。smoke 使用模拟钥匙串（见第 5 节），不会弹钥匙串授权窗；代价是 smoke 不再测到真实钥匙串读写，这部分由真机使用覆盖。
- 因 Harness 运行时未安装而跳过的测试要明确报告，不算通过。当前基线（T24.1）：本机 560 通过 / 0 失败 / 7 跳过（共 567；6 项 Harness、1 项只在 Windows 运行）；CI 安装了两个已验证版本的 Harness 运行时（T8.10、T8.13），macOS 为 566 通过 / 0 失败 / 1 跳过；Windows 为 560 通过、7 项平台跳过（其中 6 项是 T18.3 起只在 macOS 运行的 sh 状态栏组件测试）。本机要跑这 6 项，按插件 README 安装两套运行时并设置四个环境变量。
- `pnpm run typecheck`（T5.5 起：8 个纯领域模块的严格 JSDoc 类型检查，T7.4 / T7.6 加入 `menubar-status.cjs`、`menubar-panel.cjs`，T6.2 加入 `coverage-report.cjs`，T9.13 加入 `upstream-contracts.cjs`，T11.1 加入 `account-overview.cjs`，T11.2 加入 `panel-placement.cjs`，T11.4 加入 `onboarding.cjs`；已接入 CI）必须通过。修改这些模块时同步维护注解；可能缺失的数值写成 `number|null`，不要用 0 代替。
- 本地服务和预览由执行模型自己启动，并在可用的浏览器中查看，不让用户手动启动。
