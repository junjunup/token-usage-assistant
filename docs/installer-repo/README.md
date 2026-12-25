# Token 用量助手 · 安装包

**中文** · [English](#english)

**GLM、Kimi、MiniMax、Claude、Codex 的编程套餐还剩多少、什么时候重置，DeepSeek 这类按量账户还有多少余额，放在一个窗口里看。** 哪个套餐快用完，它会发系统通知；不开窗口，也能在 Windows 托盘或 Mac 菜单栏看到还剩多少。对你的账户只读；Key 只加密存在你的电脑上；没有云端服务，没有遥测，不调用任何模型。非任何平台的官方客户端。

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/junjunup/token-usage-assistant/main/docs/readme/overview-dark.png">
  <img src="https://raw.githubusercontent.com/junjunup/token-usage-assistant/main/docs/readme/overview-light.png" alt="用量总览：10 个账户，快用完的排在最前；Claude 的 5 小时窗口只剩 12%，显示为黄色（示例数据）" width="900">
</picture>

<sub>截图使用应用内置的示例数据，不是真实账户。</sub>

本仓库只发布安装包，不含源码。源码、支持的平台与验证等级、数据口径见 **[源码仓库](https://github.com/junjunup/token-usage-assistant)**。

## 下载

在 **[Releases](https://github.com/junjunup/TokenUsageAssistant/releases)** 下载：

- **Windows（x64）**：安装版 `TokenUsageAssistant-Setup-<版本>.exe` 或便携版 `TokenUsageAssistant-Portable-<版本>.exe`，不需要 Node.js。程序没有开发者签名，如果看到「Windows 已保护你的电脑」，点「更多信息 → 仍要运行」。
- **macOS（Apple Silicon，macOS 13+）**：DMG 或 ZIP，把「Token 用量助手」拖进「应用程序」。没有开发者签名，没有公证：首次打开时弹窗里没有「打开」按钮，关掉提示，到「系统设置 → 隐私与安全性」点「仍要打开」。同一版本只需操作一次；升级后可能弹一次钥匙串授权。

每个版本附带 `SHA256SUMS.txt`，下载后可以核对。完整步骤、升级与常见问题见 [安装与升级](https://github.com/junjunup/token-usage-assistant/blob/main/docs/INSTALL.md)。

当前为测试版。已安装的客户端「检查更新」只读取本仓库的 Releases；Windows 安装版在你点「下载并安装」后才从这里下载、核对校验值，再点「重启并安装」才安装，不会自行下载或安装；便携版和 Mac 版只提示。

## 隐私

- 联网查额度只用固定地址的**只读**接口；Kimi Code 订阅用的是非官方接口，界面上会注明。此外，启动时和之后每 24 小时会向 GitHub 查一次新版本（没查成就 1 小时后再试），可以关掉；服务商状态查询默认关闭。
- 编程工具的文件和数据库只读打开，只取用量计数、模型、时间、会话和项目这类元数据；对话、提示词、回复、工具内容不解析、不保存、不导出。
- Key 只在应用里由你自己填写，加密后存在你的电脑上（Windows 用 DPAPI；macOS 上加密用的密钥由钥匙串保管）。
- 没有云端服务，没有遥测。逐项说明见 [隐私说明](https://github.com/junjunup/token-usage-assistant/blob/main/docs/PRIVACY.md)。

问题与建议请到源码仓库[提 issue](https://github.com/junjunup/token-usage-assistant/issues/new/choose)；安全问题请按 [SECURITY.md](https://github.com/junjunup/token-usage-assistant/blob/main/SECURITY.md) 私下报告。

---

## English

**What is left of your Claude, Codex, GLM, Kimi and MiniMax coding plans and when they reset, and the balance of pay-as-you-go accounts such as DeepSeek, in one window.** When a plan runs low, it sends a notification; the Windows tray or Mac menu bar shows what is left without opening a window. Read-only toward your accounts; keys are stored on your computer only, encrypted; no cloud service, no telemetry, no model calls. Not an official client of any platform.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/junjunup/token-usage-assistant/main/docs/readme/overview-en-dark.png">
  <img src="https://raw.githubusercontent.com/junjunup/token-usage-assistant/main/docs/readme/overview-en-light.png" alt="Overview: ten accounts, those running low first (sample data)" width="900">
</picture>

<sub>Built-in sample data, not a real account.</sub>

> **The interface follows your system language (Chinese or English); you can switch it in Settings.**

This repository only publishes installers; it has no source. Source code, supported platforms with verification levels, and how numbers are counted: **[source repository](https://github.com/junjunup/token-usage-assistant/blob/main/README.en.md)**.

### Download

From **[Releases](https://github.com/junjunup/TokenUsageAssistant/releases)**:

- **Windows (x64)**: `TokenUsageAssistant-Setup-<version>.exe` or `TokenUsageAssistant-Portable-<version>.exe`; no Node.js needed. The program has no developer signature; if you see "Windows protected your PC", click **More info → Run anyway**.
- **macOS (Apple Silicon, macOS 13+)**: DMG or ZIP; drag "Token 用量助手" into Applications. No developer signature, not notarized: on first launch the dialog has no Open button; close it, then click **Open Anyway** in **System Settings → Privacy & Security**. Once per version; an upgrade may ask for Keychain access once.

Each release includes `SHA256SUMS.txt` for checking downloads. Full steps, upgrades and FAQ: [Install and upgrade](https://github.com/junjunup/token-usage-assistant/blob/main/docs/INSTALL.md#english).

These are beta releases. "Check for updates" in the app only reads this repository's Releases. The installed Windows build downloads and checks a new version only after you click "下载并安装" (Download and install), and installs it only after "重启并安装" (Restart and install); nothing happens by itself. The portable and Mac builds only tell you.

### Privacy

- Quotas are queried over the network through fixed, **read-only** APIs only; the Kimi Code subscription uses an unofficial one, labelled in the app. Apart from that, the app asks GitHub for a new version at start and every 24 hours (an hour later if that fails), which you can turn off; the provider status check is off by default.
- Files and databases of coding tools are opened read-only, and only metadata is taken: usage counts, model, time, session and project. Conversations, prompts, replies and tool content are not parsed, kept or exported.
- You enter keys in the app yourself; they are stored encrypted on your computer (with DPAPI on Windows; on macOS the Keychain holds the encryption key).
- No cloud service and no telemetry. Details: [Privacy](https://github.com/junjunup/token-usage-assistant/blob/main/docs/PRIVACY.md#english).

Issues and suggestions: [open an issue](https://github.com/junjunup/token-usage-assistant/issues/new/choose) in the source repository. Report security issues privately as described in [SECURITY.md](https://github.com/junjunup/token-usage-assistant/blob/main/SECURITY.md).
