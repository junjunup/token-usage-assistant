# Token Usage Assistant (Token 用量助手)

[中文](README.md) · **English**

**How long did Claude's usage limits hold you up in the last 30 days?** Drop your Claude Code logs folder on a web page and see how many times you were stopped, for how many hours, by the 5-hour or the weekly limit, and at what time of day. Worth a look before you pay for a bigger plan.

<a href="https://junjunup.github.io/token-usage-assistant/en/"><img src="site/og-en.png" alt="30 days by 24 hours: red is the time the 5-hour limit held you up, black the weekly limit (sample data)" width="760"></a>

<sub>Sample data. Red is time held up by the 5-hour limit, black by the weekly limit.</sub>

**[Open the page and see your own](https://junjunup.github.io/token-usage-assistant/en/)**, nothing to install. So far it has been tested on a Mac only, in the engines of Chrome and Safari; not in Firefox, or on Windows or Linux. If it does not work for you, please [say so](https://github.com/junjunup/token-usage-assistant/issues).

- **Not guessed from token counts.** Which request a limit rejected, and when that limit resets, are records Claude Code itself wrote on your computer.
- **Nothing is uploaded.** The logs are processed in your browser, conversations are not parsed or kept, and the page works offline once it is open.
- **How stops are counted.** A limit counts as one stop until it resets, however often you retried. Records that do not name a limit are not counted, only mentioned.
- **How the time is counted.** From the stop to the reset, or only until Claude was in use again (answers within 10 minutes of the stop do not count, because most of those requests were sent before it). The logs cannot tell waiting from sleeping, so both are included: this is how long a limit was in the way, not the working hours you lost.

Prefer a terminal, or a Claude Code plugin? See [Limit checkup](integrations/limit-checkup/README.md#english).

## The desktop app: know before you are stopped

The checkup looks back. To see what is left at any moment, use the desktop app (Windows x64, Macs with Apple silicon).

**Claude, Codex, GLM, Kimi, MiniMax, DeepSeek and more: see what is left of each of your AI coding plans, and when it resets, in one window.** When one runs low, it sends a notification; the Windows tray or Mac menu bar shows what is left without opening a window. Read-only toward your accounts; keys stay on your computer, encrypted; no server, no telemetry, no model calls. Not an official client of any platform.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/readme/overview-en-dark.png">
  <img src="docs/readme/overview-en-light.png" alt="Overview: ten accounts sorted by least left; Claude's 5-hour window has 12% left and is shown in amber; local tool tokens for today and the last 7 days below (sample data)" width="900">
</picture>

<sub>Screenshots use the app's built-in sample data, not a real account.</sub>

**[Download](https://github.com/junjunup/TokenUsageAssistant/releases)**: Windows Setup / Portable, macOS DMG / ZIP, with SHA256 checksums. Installing and first launch: see [Install and upgrade](docs/INSTALL.md#english).

Current version: **1.9.0-beta.9** (beta, not signed or notarized). History: [CHANGELOG.md](CHANGELOG.md) (Chinese).

**Before you install**

- **Except for Codex and Claude, you enter a key for each account yourself.** Codex is asked through the Codex program you are signed in to on your computer, and Claude Code hands over Claude's quota locally. The app does not read browser cookies, or login tokens and keychain items saved by other apps. That is one more step than tools that pick up your login automatically, and in exchange it never touches those things. It also means account quotas that can only be read with cookies or another app's token (for example Cursor and GitHub Copilot) are not supported.
- **The installers carry no developer signature.** Your system will say it cannot verify the publisher; check the files against `SHA256SUMS.txt` on the release page, see [Code signing](docs/CODE-SIGNING.md#english).
- **The Windows version has had no full test on a real machine.** It is built and tested automatically on GitHub's Windows runners; the in-app update has not been tried on a real machine either.
- **Most platforms have not been tried with a real account yet.** The table below states the verification level of each one; costs are estimates from your prices, not bills.

## What the app does

- **Every account on one screen**: the overview starts with one card per account, sorted by least remaining: what is left in each 5-hour / weekly / monthly window and when it resets, plus the balance of pay-as-you-go platforms (with optional reminder amounts, set separately for CNY and USD). Up to 20 accounts, each refreshed and alerted on its own; optionally the official service status of Anthropic, OpenAI, Moonshot and MiniMax. Right below: how many tokens your local tools used today and over the last 7 days, kept apart from account data and never added to it; tools found at their default location but not added yet are listed too.
- **A glance without opening a window**: the Windows tray ring shows what the tightest account has left, turning amber when low and red when used up; hover to list each account's tightest value, left-click for the panel. The Mac menu bar shows the one you are using by default (Claude, Codex or Command Code); you can also pin an account or always show the tightest. It opens the same panel. Both have an always-on-top floating window and light and dark themes.
- **Local tool usage**: how many tokens each tool used, and by request, model and project where the tool records them (Goose and Crush only keep totals per session), for Codex, Claude Code, Gemini CLI, Kimi Code CLI, Qwen Code, Cline, Kilo Code, Goose, Crush, Zcode, OpenCode and DeepSeek Harness; optional cost estimates from prices you enter (USD and CNY kept apart); records can be exported as CSV, and an optional `tua-status` command prints every account's quota as JSON or text.
- **Interface language**: Chinese and English (every page, system notifications, the tray and menus, and dialogs; a few raw messages from platforms or tools may still be Chinese). It follows your system language; you can switch it in Settings.
- **Easy updates**: the installed Windows build updates from "Check for updates" with two clicks (download and install, then restart and install) and never downloads or installs by itself; the portable and Mac builds only tell you about a new version.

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
| Subscription quota | Claude · Claude Code | Terminal sessions: status line (quota) + local OTLP component (usage of sessions started with the launcher); Claude desktop app: [quota-sync mod](integrations/claude-desktop-mod/README.md) (official live quota, one-line install) | Live-tested (macOS, quota and usage sync; the desktop mod was tested in a development session; not reconciled with the website) |
| Tool usage | Zcode | Read-only SQLite metadata | Live-tested (real database on Windows) |
| Tool usage | Claude Code session logs | Per-reply usage counts in the session files Claude Code itself writes (no launcher needed; de-duplicated against the launcher source by request id) | Live-tested (macOS, local logs read; not reconciled with the website) |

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

When a tool is updated, it is counted as usual as long as its core usage fields are unchanged: the app looks at the data structure, not the version number, and flags a change in fields on the source card. A weekly job also checks new upstream versions for compatibility (Codex, Harness).

Missing a platform you use? [Open an issue](https://github.com/junjunup/token-usage-assistant/issues/new/choose).

## Privacy

- Only fixed **read-only** APIs are called (the Kimi Code subscription quota uses an unofficial API, labelled in the app; the optional provider status pages are off by default). Conversation text, prompts, replies and tool content are not parsed, kept or exported; third-party databases are opened read-only.
- It changes another program's settings in one place only, and only after you confirm: "Connect all sessions" puts its status-line helper into Claude Code's user settings (backed up first, and you can restore it).
- You enter keys in the app yourself; they are encrypted with the system's facilities (Windows DPAPI, macOS Keychain).
- No server and no telemetry. Diagnostics are exported only when you ask, contain no conversation content or credentials, and are previewed before saving.
- The optional mod that syncs quotas from the Claude desktop app is installed by you. It hands the quota numbers, the Claude Code version, the session id and the session's folder to the assistant on your own computer (127.0.0.1), nowhere else.

What is read, where it is stored and which addresses are contacted: **[Privacy](docs/PRIVACY.md#english)**.

## Install

Full steps, upgrades, checking downloads and FAQ: **[Install and upgrade](docs/INSTALL.md#english)**.

- **Windows (x64)**: `TokenUsageAssistant-Setup-<version>.exe` or `TokenUsageAssistant-Portable-<version>.exe`; no Node.js needed. The program is unsigned (see [Code signing](docs/CODE-SIGNING.md#english)); if you see "Windows protected your PC", click **More info → Run anyway**.
- **macOS (Apple Silicon, macOS 13+)**: drag "Token 用量助手" from the DMG into Applications. On first launch the dialog has no Open button: close it, then click **Open Anyway** in **System Settings → Privacy & Security**. Once per version; an upgrade may ask for Keychain access once.

## Using it

1. On first launch a guide helps you connect your first account; add more under Accounts & settings. Enter credentials only in the app, never in a chat.
2. Connect local coding tools under Tool sources; when a tool is in its default location the app points it out and you confirm before it is added.
3. Filter by time, model, project and session under Analytics; model prices can be set in USD or CNY.
4. Closing the main window keeps the app in the menu bar / tray; it refreshes every 60 seconds by default (Codex at most every 2 minutes; Claude's quota updates while you use it).

## How numbers are counted

- Missing values show "—", not 0; `resetAt=0` shows "not started" with no made-up countdown.
- Platform quotas and tool usage are never added together. Tool records belong to no account unless you confirm an association rule.
- USD and CNY are kept apart and never converted; a drop in balance is not treated as spending; local costs are estimates from your prices, not bills.
- Tools count **reported usage**: failed or cancelled requests count if they reported usage; cache and reasoning sub-counts are not double-counted in totals.
- With incomplete coverage there is no comparison and no error rate.

More: [Install and upgrade](docs/INSTALL.md#english) · [Privacy notes](docs/PRIVACY.md#english) · [Change log](CHANGELOG.md) (Chinese) · [Contributing](CONTRIBUTING.md) (setup, project rules, plans and research)

## License and notices

- [MIT License](LICENSE). Third-party components in the installers and their licenses: [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md), [THIRD_PARTY_LICENSES.txt](THIRD_PARTY_LICENSES.txt).
- Platform and tool names belong to their owners; this project is not affiliated with or endorsed by them.
- Report security issues privately as described in [SECURITY.md](SECURITY.md); never post API keys, tokens or account details in a public issue.
