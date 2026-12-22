# 限额体检 · Limit checkup

[English](#english)

**过去 30 天，Claude 的限额拦了你几次？** 一行命令看清：是 5 小时上限还是每周上限，集中在哪几天、什么时候，被拦时离重置还有多久。想知道该不该升档，先看这个。

```
  Claude 限额体检 · 近 30 天

  5 小时上限   拦下 9 次
               被拦时离重置平均还有 2 小时 35 分，最长 4 小时 5 分
  每周上限     拦下 1 次
               被拦时离重置还有 1 天 12 小时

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
```

<sub>示例数据，省略了末尾三行说明。</sub>

## 在网页里看（什么都不用装）

打开 <https://junjunup.github.io/token-usage-assistant/>，把 `.claude` 里的 `projects` 文件夹拖进去。只在你的浏览器里读，不上传；数的就是下面这同一个文件。

## 在终端里运行（不用安装，需要 Node.js 18 以上）

macOS / Linux：

```bash
curl -fsSL https://raw.githubusercontent.com/junjunup/token-usage-assistant/main/integrations/limit-checkup/limit-checkup.cjs | node -
```

Windows（PowerShell）：

```powershell
irm https://raw.githubusercontent.com/junjunup/token-usage-assistant/main/integrations/limit-checkup/limit-checkup.cjs -OutFile "$env:TEMP\limit-checkup.cjs"; node "$env:TEMP\limit-checkup.cjs"
```

想先看代码再运行：只有[一个文件](limit-checkup.cjs)，没有依赖。

## 装成 Claude Code 插件

```bash
claude plugin install limit-checkup --marketplace junjunup/token-usage-assistant
```

之后在 Claude Code 里输入 `/limit-checkup:limit-checkup`。这样会用掉一次很短的 Claude 回复；上面的直接运行不会。

## 参数

先把文件下载下来再加参数，例如 `node limit-checkup.cjs --days 60 --lang en`。

| 参数 | 作用 |
|---|---|
| `--days 60` | 看最近多少天，默认 30 |
| `--lang zh` / `--lang en` | 语言，默认跟随系统 |
| `--json` | 输出 JSON，方便自己处理 |

## 数字怎么来的

- Claude Code 的请求被限额拒绝时，会在本机会话日志里记一条：哪个上限、什么时候重置。这里只数这些记录，**不估算**。
- 同一个上限在同一次重置之前，不管重试多少次，都只算一次。
- 只含这台电脑上的 Claude Code，不含网页版和别的电脑。换过账户的话，几个账户会算在一起。
- Claude Code 默认约 30 天后清理旧日志，所以更早的次数可能偏少。早期版本的 Claude Code 不写这种记录。
- 被拦之后你可能换了模型或用了额外用量，所以「离重置还有多久」不等于你实际停工的时间。

## 隐私

只读 `~/.claude/projects` 下的 `.jsonl` 文件（设了 `CLAUDE_CONFIG_DIR` 就读那里），只解码拒绝记录里的四个字段：`type`、`timestamp`、`error`、`quotaLimits`。对话内容直接跳过，不解码。不写任何文件，代码里没有联网的部分。

想连同 GLM、Kimi、DeepSeek、Codex 等账户的额度和余额一起看，用[桌面应用](../../README.md)。

---

<a id="english"></a>

# Limit checkup

**How many times did Claude's usage limits stop you in the last 30 days?** One command shows which limit it was (5-hour or weekly), which days, what time of day, and how far away the reset was. Worth a look before you upgrade your plan.

```
  Claude limit checkup · last 30 days

  5-hour limit   stopped you 9 times
                 reset was 2h 35m away on average, 4h 05m at most
  Weekly limit   stopped you once
                 reset was 1d 12h away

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
```

<sub>Sample data; the three closing lines are left out.</sub>

## See it on the web page (nothing to install)

Open <https://junjunup.github.io/token-usage-assistant/en/> and drop the `projects` folder inside `.claude` on it. The logs are read in your browser, never uploaded, and counted by the same file as below.

## Run it in a terminal (nothing to install; needs Node.js 18+)

macOS / Linux:

```bash
curl -fsSL https://raw.githubusercontent.com/junjunup/token-usage-assistant/main/integrations/limit-checkup/limit-checkup.cjs | node -
```

Windows (PowerShell):

```powershell
irm https://raw.githubusercontent.com/junjunup/token-usage-assistant/main/integrations/limit-checkup/limit-checkup.cjs -OutFile "$env:TEMP\limit-checkup.cjs"; node "$env:TEMP\limit-checkup.cjs"
```

Prefer to read it first? It is [one file](limit-checkup.cjs) with no dependencies.

## As a Claude Code plugin

```bash
claude plugin install limit-checkup --marketplace junjunup/token-usage-assistant
```

Then type `/limit-checkup:limit-checkup` in Claude Code. That uses one very short Claude reply; running the script directly uses none.

## Options

Download the file first, then for example `node limit-checkup.cjs --days 60 --lang en`.

| Option | What it does |
|---|---|
| `--days 60` | How many days back; 30 by default |
| `--lang zh` / `--lang en` | Language; follows your system by default |
| `--json` | JSON output for your own scripts |

## Where the numbers come from

- When a usage limit rejects a request, Claude Code writes a record to its session log on your computer: which limit, and when it resets. Only those records are counted. **Nothing is estimated.**
- All rejections by the same limit before the same reset count as one stop, however often you retried.
- It covers Claude Code on this computer only, not claude.ai or other machines. If you switched accounts, they are counted together.
- Claude Code deletes old logs after about 30 days by default, so older counts may be too low. Early versions of Claude Code did not write these records.
- After a stop you may have switched models or used extra usage, so the time to the reset is not the time you were actually idle.

## Privacy

It reads the `.jsonl` files under `~/.claude/projects` (or `CLAUDE_CONFIG_DIR`) and decodes four fields of the rejection records: `type`, `timestamp`, `error` and `quotaLimits`. Conversation text is skipped without being decoded. It writes no files and contains no network code.

To see the quotas and balances of GLM, Kimi, DeepSeek, Codex and other accounts as well, use the [desktop app](../../README.en.md).
