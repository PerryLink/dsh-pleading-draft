# dsh-pleading-draft

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式） · Node `^24.22.3 || >=26.13.1` · 轴1 执行隔离：Plugin Local-Only（插件零外联） · 轴2 端到端数据边界：`Egress: Unknown (Host-Managed)`（非 `E2E-Airgapped` 自证，取决于宿主机模型端点）
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm 累计下载量：**5,696**（2026-10-07 至 2026-12-21，[官方 API 核验](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-pleading-draft)；npm 官方口径，含 CI/镜像/爬虫）
<!-- /automd:npm-downloads -->


### 装完后第一句试试

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

## 简介

`dsh-pleading-draft` 是一款面向律师与企业法务人员的 DeepSeek Harness（DSH）纯本地只读核查插件。插件读取 JSON 或 YAML 格式的起诉状（或申请书）要素核对表（案件表头加每项请求要素一行，含序号、诉讼请求、事实依据、证据、法律依据、金额、期限各栏），依据随包规则库 `rules/pleading-draft.yaml`（`PL-001`–`PL-007`）逐项核对事实依据、证据指向、法律依据齐备性、金额与履行期限配对、表头原被告声明、要素序号唯一性以及诉请栏模板占位符残留，输出精确到行与栏的复核差异清单。

![dsh-pleading-draft 工具卡片截图](docs/assets/dsh-pleading-draft-tool-card-2026-12-13.png)

## 快速上手

1. 在 DSH 中安装并启用插件：

```bash
dsh plugin --profile <name> add dsh-pleading-draft
```

2. 在对话中使用随包快速体验样例（`samples/quickstart/input/PL-001-unsafe.json`）：

```text
用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。
```

3. 如需在本地仓库目录离线复现预期结果，可执行：

```bash
pnpm run build && node samples/quickstart/run.mjs --json
```

预期摘要：`{"tool":"pleading_draft","issueCount":1,"summary":{"error":0,"warn":1,"info":0},"skippedCount":0}`（完整结果见 `samples/quickstart/expected/result.json`）。

![快速上手运行截图](docs/assets/quickstart.png)


### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。

## 核心能力

- **起诉状四要素齐备性核对（`PL-001`–`PL-003`、`PL-005`）**：依据《中华人民共和国民事诉讼法》（2021 / 2023 修正文本核对）逐条核对每项诉讼请求是否写明事实依据、指明证据、写明法律依据，以及表头是否声明原告与被告。
- **条件必填与唯一性校验（`PL-004`、`PL-006`、`PL-007`）**：仅对填写了金额的给付请求核对是否写明履行期限（不误伤确认之诉）；核对请求要素序号在表内不重复；扫描诉请栏是否残留 `【待填】`、`TBD`、`XXX` 等模板占位符。
- **引文门禁与证据可溯源**：7 条规则中 4 条为直接条文依据（`PL-001`、`PL-002`、`PL-003`、`PL-005`），3 条为原则推论（`PL-004`、`PL-006`、`PL-007`），全部经 `check:citations` 对照 `rules/evidence/` 逐字核验。
- **未执行检查透明列报**：被停用或前置条件不适用的规则显式记入 `skipped`，绝不静默通过。
- **纯离线零副作用**：纯 ESM、不联网、不调用模型、不修改源材料文件。

## 工作原理

![dsh-pleading-draft 工作流程图](docs/assets/dsh-pleading-draft-flow-v5-light.svg)

插件注册单个工具 `pleading_draft`。调用时从本地文件（`file`）或内联文本（`material`）加载 JSON/YAML 要素核对表，保留原始列名并执行 `rules/pleading-draft.yaml` 中的 7 条规则，输出结构化 `issues`（含行号、列名、发现值、预期与补全建议）与 `skipped` 清单。

## 命令、工具与界面

| 工具名 | 作用 | 主要参数 |
|---|---|---|
| `pleading_draft` | 对起诉状要素核对表执行 `PL-001`–`PL-007` 齐备性与自洽核对 | `file`、`material` |

完整插件配置键、7 条规则明细、规则级参数及材料格式示例详见 [docs/configuration.md](docs/configuration.md)。插件不新增独立面板或斜杠命令，结果通过 DSH 工具卡片展示。

## 配置

全部 5 个插件配置键（`rulesFile`、`disabledRules`、`onlyRules`、`skipNotes`、`timeoutMs`）均可在 `cordis.yml` / profile patch 中调整；规则级参数（`PL-004` 条件触发列、`PL-005` 表头必填字段、`PL-007` 占位符词表）保存在 `rules/pleading-draft.yaml` 中。完整配置表与示例见 [docs/configuration.md](docs/configuration.md)。

## 安全边界、权限与已知限制

- **权限声明**：仅读取用户指定的本地材料文件（`writes: []`、`network: false`、`external: []`），不联网、不调用模型、不写盘。
- **诉讼与法律判断边界**：插件仅核对起诉状要素核对表的形式齐备性，不判定诉请能否获得法院支持、是否已过诉讼时效、管辖是否正确、所引法条是否现行有效或证据是否充分；实体法律判断完全由代理律师与受诉法院作出。
- **措辞与免责守卫**：渲染层强制执行措辞守卫，不输出合规/定责结论，并固定附带免责声明。

## 兼容性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **包管理器**：`pnpm@11.28.5`
- **运行方式**：纯本地离线，支持 Windows / macOS / Linux

## 扩展与进阶

- **扩展表头必填要素**：复制 `rules/pleading-draft.yaml`，在 `PL-005` 的 `fields` 中追加案由（`cause`）与受诉法院（`court`），通过 `rulesFile` 加载生效。
- **与诉讼全链路插件协同**：可与 [dsh-evidence-check](https://github.com/PerryLink/dsh-evidence-check)、[dsh-lawcite-adapter](https://github.com/PerryLink/dsh-lawcite-adapter) 搭配使用，覆盖起诉状要素、证据清单与法条引文格式核对。

## FAQ

**Q：确认之诉没有金额，会被 `PL-004` 报缺少履行期限吗？**
A：不会。`PL-004` 仅在「金额」栏已填写时才要求同时填写「期限」栏，不含金额的诉请不会误报。

**Q：「法律依据」栏只写了一句「相关法律规定」，会被 `PL-003` 查出吗？**
A：不会。`PL-003` 仅核对「法律依据」栏是否留空，不校验所引法条是否准确、现行有效或适用于本案；法条引文格式校验可配合 `dsh-lawcite-adapter`。

**Q：规则库会自行编造法条吗？**
A：不会。每条规则均带完整出处与逐字摘录，CI 通过 `pnpm run check:citations` 与 `rules/evidence/` 核验记录逐字比对。

## 生态与互操作

`dsh-pleading-draft` 属于 PerryLink DeepSeek Harness 插件家族（99 个 Apache-2.0 插件），可与 [dsh-evidence-check](https://github.com/PerryLink/dsh-evidence-check)、[dsh-contract-stance](https://github.com/PerryLink/dsh-contract-stance)、[dsh-lawcite-adapter](https://github.com/PerryLink/dsh-lawcite-adapter) 组成诉讼与法务核对工具链。完整家族目录见 [docs/family.md](docs/family.md)。

## 开发与许可证

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` 依次执行 `typecheck`、`test`、`check:citations`、`check:readmes`、`verify:self-contained` 与 `check:lockfile`。问题排查见 [TROUBLESHOOTING.md](TROUBLESHOOTING.md)，变更记录见 [CHANGELOG.md](CHANGELOG.md)，安全披露见 [SECURITY.md](SECURITY.md)。本项目基于 [Apache-2.0](LICENSE) 许可证开源。

<!-- automd:footer -->
© PerryLink · [Apache-2.0](LICENSE)
<!-- /automd:footer -->
