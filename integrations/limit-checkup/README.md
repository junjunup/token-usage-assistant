# 限额体检 · Limit checkup

[English](#english)

**过去 30 天，Claude 的限额一共挡了你多久？** 被拦了几次、挡了多少小时、是 5 小时上限还是每周上限、集中在哪几天和什么时候，一次看清。想换更贵的套餐之前，先看看这个。

```
  Claude 限额体检 · 近 30 天

  一共挡了你 59 小时 15 分

  5 小时上限   拦下 9 次
               挡了 23 小时 15 分，最长一次 4 小时 5 分
  每周上限     拦下 1 次
               挡了 36 小时

  哪几天
    12 月 2 日   ■ 1
    12 月 8 日   ■■ 2
    12 月 9 日   ■ 1
    12 月 10 日  ■■■ 3
    12 月 11 日  ■ 1
    12 月 12 日  ■■ 2

  什么时候
    凌晨 0–6 点    ·
    上午 6–12 点   ■■ 2
    下午 12–18 点  ■■■■■■ 6
    晚上 18–24 点  ■■ 2

  → 10 次里有 9 次集中在 12 月 8 日到 12 月 12 日。
  → 10 次里有 8 次，重置后 10 分钟内就又用上了。

  同一个上限在重置前只算拦了一次。
  时间从被拦算到重置，还没重置的算到现在；重置前又用上的，只算到那时（被拦后 10 分钟内的回复不算）；两个上限同时挡着的只算一遍。这段时间里你未必都想用。
  次数和时刻来自 Claude Code 自己写的记录。不解析对话，不联网。
  只含这些日志记下的 Claude Code，不含 claude.ai 网页和别的电脑。Claude Code 默认约 30 天后清理旧日志，更早的可能已经没了。
  github.com/junjunup/token-usage-assistant
```

<sub>示例数据。</sub>

## 在网页里看（什么都不用装）

打开 <https://junjunup.github.io/token-usage-assistant/>，把 `.claude` 里的 `projects` 文件夹拖进去。只在你的浏览器里读，不上传；计数用的就是下面这个文件。

## 在终端里运行（需要 Node.js 18 以上）

macOS / Linux，在随便哪个文件夹里：

```bash
curl -fsSLO https://raw.githubusercontent.com/junjunup/token-usage-assistant/f8dfe5f988ef2a3f5ab4ac64d1a7e0d8af948fd4/integrations/limit-checkup/limit-checkup.cjs
shasum -a 256 limit-checkup.cjs
node limit-checkup.cjs
```

Windows（PowerShell）：

```powershell
irm https://raw.githubusercontent.com/junjunup/token-usage-assistant/f8dfe5f988ef2a3f5ab4ac64d1a7e0d8af948fd4/integrations/limit-checkup/limit-checkup.cjs -OutFile limit-checkup.cjs
(Get-FileHash limit-checkup.cjs).Hash
node limit-checkup.cjs
```

第二行应该显示 `5c57e009f025c430c75c6df204f6b859c02b8b442b3d8d9a76d9877fc45c378e`（大小写不论），不一样就别运行。地址里写死了提交号，仓库以后怎么改，你下载到的都是这一份。想先看代码：只有[一个文件](limit-checkup.cjs)，没有依赖。

## 装成 Claude Code 插件

```bash
claude plugin install limit-checkup --marketplace junjunup/token-usage-assistant
```

之后在 Claude Code 里输入 `/limit-checkup:limit-checkup`。这样会用掉一次 Claude 回复（Claude 把报告原样贴出来），统计结果也会进入那次会话；网页和终端不会。

## 参数

例如 `node limit-checkup.cjs --days 60 --lang en`。

| 参数 | 作用 |
|---|---|
| `--days 60` | 看最近多少天，默认 30 |
| `--lang zh` / `--lang en` | 语言，默认跟随系统 |
| `--json` | 输出 JSON，方便自己处理 |

## 数字怎么来的

**次数。** Claude Code 的请求被限额拒绝时，会在本机会话日志里记一条：哪个上限、什么时候重置。这里只数这些记录，不靠 Token 用量去猜。同一个上限在同一次重置之前，不管重试多少次，都只算一次。没写明是哪个上限或什么时候重置的记录不计入，只在报告里另外提一句。

**时间。**

- 从被拦的那一刻算到重置，还没重置的算到现在。两个上限同时挡着的时间只算一遍。
- 重置前你又用上了（换了模型，或用了额外用量），只算到那时。怎么知道的：日志里又有了 Claude 的回复。被拦后 10 分钟内的回复不算，那可能是被拦之前就发出去的。
- 你在睡觉、在开会，日志里看不出来，所以也算在里面。它说的是限额挡着的时间，不是你损失的工时。

**范围。** 只含日志所在的那台电脑上的 Claude Code，不含 claude.ai 网页和别的电脑；换过账户的话，几个账户会算在一起。30 天是日历上的 30 天，含今天。Claude Code 默认约 30 天后清理旧日志，早期版本也不写这种记录，所以更早的可能偏少。

## 隐私

只读 `~/.claude/projects` 和 `~/.config/claude/projects` 下的 `.jsonl` 会话日志（设了 `CLAUDE_CONFIG_DIR` 就只读那里）。每条记录最多解析五个字段：`type`、`timestamp`、`error`、`quotaLimits`、`requestId`，最后一个只看有没有。其余内容，包括对话，不解析、不保存、不显示。不写任何文件，代码里没有联网的部分。

想随时知道还剩多少，用[桌面应用](../../README.md#桌面应用被拦之前就知道)。

---

<a id="english"></a>

# Limit checkup

**How long did Claude's usage limits hold you up in the last 30 days?** How many times you were stopped, for how many hours, by the 5-hour or the weekly limit, on which days and at what time. Worth a look before you pay for a bigger plan.

```
  Claude limit checkup · last 30 days

  Held you up for 59h 15m in all

  5-hour limit   stopped you 9 times
                 held you up for 23h 15m, 4h 05m at most
  Weekly limit   stopped you once
                 held you up for 36h

  Which days
    Dec 2   ■ 1
    Dec 8   ■■ 2
    Dec 9   ■ 1
    Dec 10  ■■■ 3
    Dec 11  ■ 1
    Dec 12  ■■ 2

  What time
    night 0–6        ·
    morning 6–12     ■■ 2
    afternoon 12–18  ■■■■■■ 6
    evening 18–24    ■■ 2

  → 9 of the 10 fell between Dec 8 and Dec 12.
  → 8 of the 10 times Claude was in use again within 10 minutes of the reset.

  A limit counts as one stop until it resets.
  Time runs from the stop to the reset (to now if it has not reset yet), or until Claude was in use again (answers within 10 minutes of the stop do not count). Time covered by two limits at once counts once. You may not have wanted all of it.
  Stops and times come from the records Claude Code itself writes. Conversations are not parsed, nothing is sent.
  Only the Claude Code sessions in these logs, not claude.ai or other machines. Claude Code deletes logs after about 30 days by default, so older stops may be gone.
  github.com/junjunup/token-usage-assistant
```

<sub>Sample data.</sub>

## See it on the web page (nothing to install)

Open <https://junjunup.github.io/token-usage-assistant/en/> and drop the `projects` folder inside `.claude` on it. The logs are read in your browser, never uploaded, and counted by the same file as below.

## Run it in a terminal (needs Node.js 18 or later)

macOS / Linux, in any folder:

```bash
curl -fsSLO https://raw.githubusercontent.com/junjunup/token-usage-assistant/f8dfe5f988ef2a3f5ab4ac64d1a7e0d8af948fd4/integrations/limit-checkup/limit-checkup.cjs
shasum -a 256 limit-checkup.cjs
node limit-checkup.cjs
```

Windows (PowerShell):

```powershell
irm https://raw.githubusercontent.com/junjunup/token-usage-assistant/f8dfe5f988ef2a3f5ab4ac64d1a7e0d8af948fd4/integrations/limit-checkup/limit-checkup.cjs -OutFile limit-checkup.cjs
(Get-FileHash limit-checkup.cjs).Hash
node limit-checkup.cjs
```

The second line should print `5c57e009f025c430c75c6df204f6b859c02b8b442b3d8d9a76d9877fc45c378e` (upper or lower case). If it does not, do not run the file. The address names one commit, so you get this exact file whatever happens in the repository later. Prefer to read it first? It is [one file](limit-checkup.cjs) with no dependencies.

## As a Claude Code plugin

```bash
claude plugin install limit-checkup --marketplace junjunup/token-usage-assistant
```

Then type `/limit-checkup:limit-checkup` in Claude Code. That uses one Claude reply (Claude repeats the report as it is), and the counts become part of that session; the page and the terminal do neither.

## Options

For example `node limit-checkup.cjs --days 60 --lang en`.

| Option | What it does |
|---|---|
| `--days 60` | How many days back; 30 by default |
| `--lang zh` / `--lang en` | Language; follows your system by default |
| `--json` | JSON output for your own scripts |

## Where the numbers come from

**Stops.** When a usage limit rejects a request, Claude Code writes a record to its session log on your computer: which limit, and when it resets. Only those records are counted; nothing is guessed from token counts. All rejections by the same limit before the same reset count as one stop, however often you retried. Records that do not say which limit it was or when it resets are not counted; the report only mentions them.

**Time.**

- It runs from the stop to the reset, or to now if the limit has not reset yet. Time covered by two limits at once counts once.
- If you were using Claude again before the reset (another model, or extra usage), it runs only until then. The log shows it: Claude answered again. Answers within 10 minutes of the stop do not count, because those requests may have been sent before it.
- The log cannot tell whether you were asleep or in a meeting, so that time is included. This is how long a limit was in the way, not the working hours you lost.

**Coverage.** Claude Code on the computer the logs come from, not claude.ai or other machines; if you switched accounts, they are counted together. The 30 days are calendar days, today included. Claude Code deletes old logs after about 30 days by default, and early versions did not write these records, so older counts may be too low.

## Privacy

It reads the `.jsonl` session logs under `~/.claude/projects` and `~/.config/claude/projects` (or only `CLAUDE_CONFIG_DIR`, if you set it). Of a record it parses at most five fields: `type`, `timestamp`, `error`, `quotaLimits` and `requestId`, and of the last only whether it is there. Everything else, conversations included, is not parsed, kept or shown. It writes no files and contains no network code.

To see what is left at any moment, use the [desktop app](../../README.en.md#the-desktop-app-know-before-you-are-stopped).
