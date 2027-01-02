# `dsh-pleading-draft` 市场实拍 3 图分镜草案

> 既有实拍资产已保留：`docs/assets/dsh-pleading-draft-tool-card-2026-12-13.png`、`docs/assets/quickstart.png`、`docs/assets/dsh-pleading-draft-flow-v5-light.svg`、`docs/social-preview.png`。以下分镜供后续统一补拍 1440×900 实拍图时参考（严禁包含真实当事人姓名、案号或敏感信息）。

## Shot 1：首跑工具卡片总览（核心场景）

- **画面**：DSH Desktop 对话区展示 `pleading_draft` 对 `samples/quickstart/input/PL-001-unsafe.json` 的核对结果卡片。
- **重点元素**：`issueCount: 1`、`warn: 1`、`skippedCount: 0`，清晰露出行号、列名与差异说明。

## Shot 2：7 条规则全量差异与跳过项展示

- **画面**：运行含多条诉请与条件跳过项的合成样例，展开工具卡片中的 `issues` 列表与 `skipped` 原因说明。
- **重点元素**：同时呈现直接条文规则（`PL-001`–`PL-003`/`PL-005`）与条件规则（`PL-004` 确认之诉不误报）及免责提示。

## Shot 3：规则配置与本地只读边界

- **画面**：展示 `rulesFile` / `onlyRules` / `disabledRules` 配置界面或 `cordis.yml` 片段，并标注 `network: false`、`writes: []` 纯本地离线边界。
