---
description: How long usage limits held you up in the last 30 days / 过去 30 天被限额挡了多久
allowed-tools: Bash(node:*)
disable-model-invocation: true
---

!`node "${CLAUDE_PLUGIN_ROOT}/limit-checkup.cjs"`

The report above is finished. Repeat it exactly as it is, in a code block, and add nothing: no advice, no estimate, no other tool call. If it is an error instead (for example, `node` was not found), say so in one sentence.
