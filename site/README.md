# 网页 · Website

<https://junjunup.github.io/token-usage-assistant/>

把 Claude Code 的日志文件夹拖进网页，看过去 30 天被限额拦下的每一次；下面是应用界面的在线演示（示例数据）。

- 日志只在浏览器里读，不上传。页面的安全策略（`index.html` 里的 `Content-Security-Policy`）禁止脚本连接任何地址，断网也能用。
- 计数用的就是命令行那一个文件：[limit-checkup.cjs](../integrations/limit-checkup/limit-checkup.cjs)，构建时原样放进网页，不另写一套。
- 没有日志的日子画成空格子，不当作「没被拦」。
- 演示里不能填 Key。

| 文件 | 作用 |
|---|---|
| `index.html`、`site.css`、`words.js` | 页面、样式、中英文文字 |
| `read-logs.js` | 读拖进来的文件夹 |
| `wall.js` | 30 天 × 24 小时的格子，和示例数据 |
| `card.js` | 画可以保存的图片 |
| `site.js` | 页面上的操作 |

本地构建：`pnpm run build:site`，输出在 `dist/site`。

---

Drop your Claude Code logs folder on the page to see every time a usage limit stopped you in the last 30 days, with a live demo of the app below it (sample data). The logs are read in your browser and never uploaded: the page's `Content-Security-Policy` forbids its scripts to connect anywhere, and it works offline once open. It counts with the same file as the command, [limit-checkup.cjs](../integrations/limit-checkup/limit-checkup.cjs). Days without logs are drawn empty, not as "no stops". The demo takes no keys. Build it with `pnpm run build:site`; the output is in `dist/site`.
