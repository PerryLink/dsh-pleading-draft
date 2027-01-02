# dsh-pleading-draft

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` PTC 預設模式） · Node `^24.22.3 || >=26.13.1` · 軸1 執行隔離：Plugin Local-Only（外掛零外連） · 軸2 端到端資料邊界：`Egress: Unknown (Host-Managed)`
<!-- /automd:compat -->

## 簡介

`dsh-pleading-draft` 是一款面向律師與企業法務人員的 DeepSeek Harness（DSH）純本地唯讀核對外掛。外掛讀取 JSON 或 YAML 格式的起訴狀（或申請書）要素核對表（案件表頭加每項請求要素一行，含序號、訴訟請求、事實依據、證據、法律依據、金額、期限各欄），依據隨包規則庫 `rules/pleading-draft.yaml`（`PL-001`–`PL-007`）逐項核對事實依據、證據指向、法律依據齊備性、金額與履行期限配對、表頭原被告聲明、要素序號唯一性以及訴請欄範本佔位符殘留，輸出精確到行與欄的覆核差異清單。

![dsh-pleading-draft 工具卡片截圖](docs/assets/dsh-pleading-draft-tool-card-2026-12-13.png)

## 快速上手

1. 在 DSH 中安裝並啟用外掛：

```bash
dsh plugin --profile <name> add dsh-pleading-draft
```

2. 在對話中使用隨包快速體驗範例（`samples/quickstart/input/PL-001-unsafe.json`）：

```text
用自帶範例跑一次這項檢查，告訴我發現了幾條問題、分別是什麼級別。
```

3. 如需在本地倉庫目錄離線重現預期結果，可執行：

```bash
pnpm run build && node samples/quickstart/run.mjs --json
```

預期摘要：`{"tool":"pleading_draft","issueCount":1,"summary":{"error":0,"warn":1,"info":0},"skippedCount":0}`（完整結果見 `samples/quickstart/expected/result.json`）。

![快速上手執行截圖](docs/assets/quickstart.png)

## 核心能力

- **起訴狀四要素齊備性核對（`PL-001`–`PL-003`、`PL-005`）**：依據《中華人民共和國民事訴訟法》（2021 / 2023 修正文本核對）逐條核對每項訴訟請求是否寫明事實依據、指明證據、寫明法律依據，以及表頭是否聲明原告與被告。
- **條件必填與唯一性校驗（`PL-004`、`PL-006`、`PL-007`）**：僅對填寫了金額的給付請求核對是否寫明履行期限（不誤傷確認之訴）；核對請求要素序號在表內不重複；掃描訴請欄是否殘留 `【待填】`、`TBD`、`XXX` 等範本佔位符。
- **引文門禁與證據可溯源**：7 條規則中 4 條為直接條文依據（`PL-001`、`PL-002`、`PL-003`、`PL-005`），3 條為原則推論（`PL-004`、`PL-006`、`PL-007`），全部經 `check:citations` 對照 `rules/evidence/` 逐字核驗。
- **未執行檢查透明列報**：被停用或前置條件不適用的規則顯式記入 `skipped`，絕不靜默通過。
- **純離線零副作用**：純 ESM、不連網、不呼叫模型、不修改源材料檔案。

## 工作原理

![dsh-pleading-draft 工作流程圖](docs/assets/dsh-pleading-draft-flow-v5-light.svg)

外掛註冊單個工具 `pleading_draft`。呼叫時從本地檔案（`file`）或內聯文字（`material`）載入 JSON/YAML 要素核對表，保留原始欄名並執行 `rules/pleading-draft.yaml` 中的 7 條規則，輸出結構化 `issues`（含行號、欄名、發現值、預期與補全建議）與 `skipped` 清單。

## 命令、工具與介面

| 工具名 | 作用 | 主要參數 |
|---|---|---|
| `pleading_draft` | 對起訴狀要素核對表執行 `PL-001`–`PL-007` 齊備性與自洽核對 | `file`、`material` |

完整外掛配置鍵、7 條規則明細、規則級參數及材料格式範例詳見 [docs/configuration.md](docs/configuration.md)。外掛不新增獨立面板或斜線命令，結果透過 DSH 工具卡片展示。

## 配置

全部 5 個外掛配置鍵（`rulesFile`、`disabledRules`、`onlyRules`、`skipNotes`、`timeoutMs`）均可在 `cordis.yml` / profile patch 中調整；規則級參數（`PL-004` 條件觸發欄、`PL-005` 表頭必填欄位、`PL-007` 佔位符詞表）保存在 `rules/pleading-draft.yaml` 中。完整配置表與範例見 [docs/configuration.md](docs/configuration.md)。

## 安全邊界、權限與已知限制

- **權限聲明**：僅讀取使用者指定的本地材料檔案（`writes: []`、`network: false`、`external: []`），不連網、不呼叫模型、不寫入磁碟。
- **訴訟與法律判斷邊界**：外掛僅核對起訴狀要素核對表的形式齊備性，不判定訴請能否獲得法院支持、是否已過訴訟時效、管轄是否正確、所引法條是否現行有效或證據是否充分；實體法律判斷完全由代理律師與受訴法院作出。
- **措辭與免責守衛**：渲染層強制執行措辭守衛，不輸出合規/定責結論，並固定附帶免責聲明。

## 相容性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` PTC 預設模式）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **套件管理器**：`pnpm@11.28.5`
- **執行方式**：純本地離線，支援 Windows / macOS / Linux

## 擴充與進階

- **擴充表頭必填要素**：複製 `rules/pleading-draft.yaml`，在 `PL-005` 的 `fields` 中追加案由（`cause`）與受訴法院（`court`），透過 `rulesFile` 載入生效。
- **與訴訟全鏈路外掛協同**：可與 `dsh-evidence-check`、`dsh-lawcite-adapter` 搭配使用，覆蓋起訴狀要素、證據清單與法條引文格式核對。

## FAQ

**Q：確認之訴沒有金額，會被 `PL-004` 報缺少履行期限嗎？**
A：不會。`PL-004` 僅在「金額」欄已填寫時才要求同時填寫「期限」欄，不含金額的訴請不會誤報。

**Q：「法律依據」欄只寫了一句「相關法律規定」，會被 `PL-003` 查出嗎？**
A：不會。`PL-003` 僅核對「法律依據」欄是否留空，不校驗所引法條是否準確、現行有效或適用於本案；法條引文格式校驗可配合 `dsh-lawcite-adapter`。

**Q：規則庫會自行編造法條嗎？**
A：不會。每條規則均帶完整出處與逐字摘錄，CI 透過 `pnpm run check:citations` 與 `rules/evidence/` 核驗記錄逐字比對。

## 生態與互操作

`dsh-pleading-draft` 屬於 PerryLink DeepSeek Harness 外掛家族，可與 `dsh-evidence-check`、`dsh-contract-stance`、`dsh-lawcite-adapter` 組成訴訟與法務核對工具鏈。完整家族目錄見 [docs/family.md](docs/family.md)。

## 開發與授權條款

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` 依序執行 `typecheck`、`test`、`check:citations`、`check:readmes`、`verify:self-contained` 與 `check:lockfile`。問題排查見 [TROUBLESHOOTING.md](TROUBLESHOOTING.md)，變更記錄見 [CHANGELOG.md](CHANGELOG.md)，安全揭露見 [SECURITY.md](SECURITY.md)。本專案基於 [Apache-2.0](LICENSE) 授權條款開源。

<!-- automd:footer -->
© PerryLink · [Apache-2.0](LICENSE)
<!-- /automd:footer -->
