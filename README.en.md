# Token Usage Assistant (Token 用量助手)

[中文](README.md) · **English**

**How long did Claude's usage limits hold you up in the last 30 days?** Drop your Claude Code logs folder on a web page and see how many times you were stopped, for how many hours, by the 5-hour or the weekly limit, and at what time of day. Worth a look before you pay for a bigger plan.

<a href="https://junjunup.github.io/token-usage-assistant/en/"><img src="site/og-en.png" alt="30 days by 24 hours: red is the time the 5-hour limit held you up, black the weekly limit (sample data)" width="760"></a>

<sub>Sample data. Red is time held up by the 5-hour limit, black by the weekly limit.</sub>

**[Open the page and see your own](https://junjunup.github.io/token-usage-assistant/en/)**, nothing to install. So far it has been tested on a Mac only, in the engines of Chrome and Safari; not in Firefox, or on Windows or Linux. If it does not work for you, please [say so](https://github.com/junjunup/token-usage-assistant/issues).

- **Not guessed from token counts.** Which request a limit rejected, and when that limit resets, are records Claude Code itself wrote on your computer.
- **Nothing is uploaded.** The logs are processed in your browser, conversations are not parsed or kept, and once the page is open you can see your result without a connection.
- **How stops are counted.** A limit counts as one stop until it resets, however often you retried. Records that do not name a limit are not counted, only mentioned.
- **How the time is counted.** From the stop to the reset, or only until Claude was in use again (answers within 10 minutes of the stop do not count, because those requests may have been sent before it). The logs cannot tell waiting from sleeping, so both are included: this is how long a limit was in the way, not the working hours you lost.

Prefer a terminal, or a Claude Code plugin? See [Limit checkup](integrations/limit-checkup/README.md#english).

## The desktop app: know before you are stopped

The checkup looks back. To see what is left at any moment, use the desktop app (Windows x64, Macs with Apple silicon).

**What is left of your Claude, Codex, GLM, Kimi and MiniMax coding plans and when they reset, and the balance of pay-as-you-go accounts such as DeepSeek, in one window.** When a plan runs low, it sends a notification; the Windows tray or Mac menu bar shows what is left without opening a window. Read-only toward your accounts; keys are stored on your computer only, encrypted; no cloud service, no telemetry, no model calls. Not an official client of any platform.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/readme/overview-en-dark.png">
  <img src="docs/readme/overview-en-light.png" alt="Overview: ten accounts, those running low first; Claude's 5-hour window has 12% left and is shown in amber; local tool tokens for today and the last 7 days below (sample data)" width="900">
</picture>

<sub>Screenshots use the app's built-in sample data, not a real account.</sub>

**[Download](https://github.com/junjunup/TokenUsageAssistant/releases)**: Windows Setup / Portable, macOS DMG / ZIP, with SHA256 checksums. Installing and first launch: see [Install and upgrade](docs/INSTALL.md#english).

Current version: **1.9.0-beta.9** (beta, no developer signature, not notarized). History: [CHANGELOG.md](CHANGELOG.md) (Chinese).

**Before you install**

- **Except for Codex and Claude, you enter a key for each account yourself.** Codex is asked through the Codex program you are signed in to on your computer, and Claude Code hands over Claude's quota locally. The app does not read browser cookies, or login tokens and keychain items saved by other apps. That is one more step than tools that pick up your login automatically, and in exchange it leaves those things alone. Quotas of Cursor and GitHub Copilot are not supported.
- **The installers carry no developer signature.** Your system will say it cannot verify the publisher; check the files against `SHA256SUMS.txt` on the release page, see [Code signing](docs/CODE-SIGNING.md#english).
- **The Windows version has had no full test on a real machine.** It is built and tested automatically on GitHub's Windows runners; the in-app update has not been tried on a real machine either.
- **Most platforms have not been tried with a real account yet.** The table below states the verification level of each one; costs are estimates from your prices, not bills.

## What the app does

- **Every account on one screen.** One card per account: what is left in its tightest window and when that resets, or the balance on pay-as-you-go platforms. Accounts running low come first. Up to 20 accounts, refreshed every 60 seconds by default (Codex at most every 2 minutes; Claude's quota updates while you use it).
- **A glance without opening a window.** The Windows tray ring shows the tightest account, amber when low and red when used up. The Mac menu bar follows the tool you are using by default: it recognizes Claude and Codex (desktop app or terminal command) and the Command Code desktop app, and otherwise keeps the last one; you can also pin an account or always show the tightest. A left-click on either opens the same small panel. There is also a floating window that can stay on top.
- **Tokens used by local tools.** It reads the local usage records of the coding tools in the table below, shown apart from account quotas and never added to them. It can estimate costs from prices you enter, and export CSV.
- **For scripts.** Once turned on under Settings → Advanced, the `tua-status` command prints each account's quota as JSON or text.
- **Chinese and English interface**, following your system language by default.
- **Updates.** The installed Windows build can download a new version inside the app and then open its installer, each only when you click; the portable and Mac builds only tell you about a new version.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/readme/panel-en-dark.png">
  <img src="docs/readme/panel-en-light.png" alt="Tray / menu bar panel: the current account's quota windows, a pace warning and what other accounts have left (sample data)" width="320">
</picture>

## Supported platforms and tools

Verification levels: **Live-tested** = tried read-only with a real account or real data; **Sample-tested** = tested only with API samples or synthetic data, not yet tried with a real account. You also see this label when you add an account in the app. Compared a platform with your own account? Please send a [platform verification report](https://github.com/junjunup/token-usage-assistant/issues/new?template=verification.yml): just whether it matches and what differs, no keys or account details.

### Tried with a real account or real data

| Kind | Name | How it reads | Verification |
|---|---|---|---|
| Platform quota | Command Code | Official usage API | Live-tested (real account on Windows and macOS; not reconciled line by line with the website) |
| Subscription quota | ChatGPT · Codex | Read-only methods of the local official Codex program | Live-tested (Windows, read-only query of a Pro account; not tried on macOS) |
| Subscription quota | Claude · Claude Code | Terminal sessions: status line (quota) + local OTLP component (usage of sessions started with the launcher); Claude desktop app: [quota-sync mod](integrations/claude-desktop-mod/README.md) (one-line install; the numbers come from Claude, not estimated) | Live-tested (macOS, quota and usage sync; the desktop mod was tested in a development session; not reconciled with the website) |
| Tool usage | Zcode | Read-only SQLite metadata | Live-tested (real database on Windows) |
| Tool usage | Claude Code session logs | Per-reply usage counts in the session files Claude Code itself writes (no launcher needed; with both sources on, a request counts once) | Live-tested (macOS, local logs read; not reconciled with the website) |

### Tested with samples or synthetic data only, not yet with a real account

<details>
<summary>Show all</summary>

| Kind | Name | How it reads | Verification |
|---|---|---|---|
| Platform quota | GLM Coding Plan (China / international) | Official quota API | Sample-tested |
| Platform quota | MiniMax Token Plan (China / international) | Official quota API | Sample-tested |
| Platform quota | Volcengine personal Agent Plan (Beijing) | Official AFP quota API | Sample-tested |
| Platform quota | OpenCode Go | Official usage API (percentages for three periods) | Sample-tested |
| Platform quota | Kimi Code subscription (China / international) | **Unofficial endpoint** (Kimi publishes no documentation; 5-hour, weekly and monthly percentages) | Sample-tested (samples from third-party tools) |
| Platform quota | ZenMux subscription | Official management API (5-hour and 7-day usage; needs a Management API Key) | Sample-tested |
| Balance | DeepSeek | Official balance API | Sample-tested |
| Balance | Kimi open platform (China / international) | Official balance API | Sample-tested |
| Balance | Kimi open platform · organization balance (China / international) | Official Admin API (Admin key with only billing read access) | Sample-tested |
| Balance | SiliconFlow (China / international) | Official user info API (granted and topped-up parts read from the official example) | Sample-tested |
| Balance | StepFun (China) | Official account API (available balance; Step Plan quota has no query API) | Sample-tested |
| Balance | ZenMux | Official management API (USD balance; needs a Management API Key) | Sample-tested |
| Key limit and spend | OpenRouter | Official key API (this key's limit, budgets, reported spend) | Sample-tested |
| Tool usage | OpenCode | Read-only SQLite metadata | Sample-tested |
| Tool usage | Codex | Usage snapshots in local rollout files | Sample-tested |
| Tool usage | Gemini CLI | Per-reply usage counts in local session files (structure from the official open-source code) | Sample-tested |
| Tool usage | Kimi Code CLI | Per-call usage records in local sessions (structure from the official open-source code) | Sample-tested |
| Tool usage | Qwen Code | Per-reply usage counts in local session files (structure from the official open-source code) | Sample-tested |
| Tool usage | Cline | Per-turn usage counts in local session files (structure from the official open-source code) | Sample-tested |
| Tool usage | Kilo Code | Usage metadata in kilo.db (same structure as OpenCode) | Sample-tested |
| Tool usage | Goose, Crush | Each session's accumulated usage in the local database (session totals, not requests) | Sample-tested |
| Tool usage | DeepSeek Harness | Optional local plugin export | Sample-tested (plus contract tests on the official runtime) |

</details>

When a coding tool is updated, the app looks at the data structure, not the version number: as long as the core usage fields are unchanged it counts as usual, and if they change it says so on the source card. A weekly job in this repository also checks whether new versions of Codex and Harness are still compatible.

Missing a platform you use? [Open an issue](https://github.com/junjunup/token-usage-assistant/issues/new/choose).

## Privacy

- Quotas are queried over the network through fixed, **read-only** APIs only; the Kimi Code subscription uses an unofficial one, labelled in the app. Apart from that, the app asks GitHub for a new version at start and every 24 hours (an hour later if that fails), which you can turn off; the provider status check is off by default.
- Files and databases of coding tools are opened read-only, and only metadata is taken: usage counts, model, time, session and project. Conversations, prompts, replies and tool content are not parsed, kept or exported.
- It changes another program's settings in one place only, and only after you confirm: "Connect all sessions" puts its status-line helper into Claude Code's user settings (backed up first, and you can restore it).
- You enter keys in the app yourself; they are stored encrypted on your computer (with DPAPI on Windows; on macOS the Keychain holds the encryption key).
- No cloud service and no telemetry. Diagnostics are exported only when you ask, and contain no conversation content or credentials.
- The optional mod that syncs quotas from the Claude desktop app is installed by you. It hands the quota numbers, the Claude Code version, the session id and the session's folder to the assistant on your own computer (127.0.0.1), nowhere else.

What is read, where it is stored and which addresses are contacted: **[Privacy](docs/PRIVACY.md#english)**.

## Install

Full steps, upgrades, checking downloads and FAQ: **[Install and upgrade](docs/INSTALL.md#english)**.

- **Windows (x64)**: `TokenUsageAssistant-Setup-<version>.exe` or `TokenUsageAssistant-Portable-<version>.exe`; no Node.js needed. The program has no developer signature (see [Code signing](docs/CODE-SIGNING.md#english)); if you see "Windows protected your PC", click **More info → Run anyway**.
- **macOS (Apple silicon, macOS 13 or later)**: drag "Token 用量助手" from the DMG into Applications. On first launch the dialog has no Open button: close it, then click **Open Anyway** in **System Settings → Privacy & Security**. Once per version; an upgrade may ask for Keychain access once.

On first launch a guide helps you connect your first account; add more accounts and local tools in Settings.

## How numbers are counted

- What cannot be read shows "—", not 0; a window that has not started gets no made-up countdown.
- Platform quotas and local tool usage are never added together, and tool usage is never assigned to an account on its own.
- CNY and USD are kept apart and never converted. Costs are estimates from prices you enter, not bills.
- What a tool reports is what counts: a failed or cancelled request counts if it reported usage.

More: [Install and upgrade](docs/INSTALL.md#english) · [Privacy notes](docs/PRIVACY.md#english) · [Change log](CHANGELOG.md) (Chinese) · [Contributing](CONTRIBUTING.md) (setup, project rules, plans and research)

## License and notices

- [MIT License](LICENSE). Third-party components in the installers and their licenses: [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md), [THIRD_PARTY_LICENSES.txt](THIRD_PARTY_LICENSES.txt).
- Platform and tool names belong to their owners; this project is not affiliated with or endorsed by them.
- Report security issues privately as described in [SECURITY.md](SECURITY.md); never post API keys, tokens or account details in a public issue.
