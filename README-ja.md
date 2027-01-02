# dsh-pleading-draft

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（`0.4.1-alpha.1` PTC デフォルトモード対応） · Node `^24.22.3 || >=26.13.1` · プラグイン単体ローカル実行・読み取り専用
<!-- /automd:compat -->

## 概要

`dsh-pleading-draft` は、訴訟担当弁護士および企業法務向けの DeepSeek Harness（DSH）ローカル読み取り専用検証プラグインです。JSON または YAML 形式の訴状要素チェックリスト（事件ヘッダおよび請求ごとの行：連番・請求趣旨・事実根拠・証拠・法的根拠・金額・履行期限）を読み込み、同梱ルール `rules/pleading-draft.yaml`（`PL-001`–`PL-007`）に基づき要素欠落、金額と期限の対応漏れ、原告・被告ヘッダ欠落、連番重複、テンプレート仮文言の残存を行・列単位で報告します。

![dsh-pleading-draft ツールカード画面](docs/assets/dsh-pleading-draft-tool-card-2026-12-13.png)

## クイックスタート

1. DSH にプラグインをインストールして有効化します：

```bash
dsh plugin --profile <name> add dsh-pleading-draft
```

2. チャットで同梱サンプル（`samples/quickstart/input/PL-001-unsafe.json`）を実行します：

```text
同梱サンプルでこのチェックを実行し、検出された問題件数と重要度レベルを教えてください。
```

3. ローカルリポジトリでオフライン再現する場合：

```bash
pnpm run build && node samples/quickstart/run.mjs --json
```

期待されるサマリー：`{"tool":"pleading_draft","issueCount":1,"summary":{"error":0,"warn":1,"info":0},"skippedCount":0}`（詳細は `samples/quickstart/expected/result.json`）。

![クイックスタート実行画面](docs/assets/quickstart.png)

## 主な機能

- **訴状 4 要素の網羅性チェック（`PL-001`–`PL-003`、`PL-005`）**：中華人民共和国民事訴訟法（2021 / 2023 改正条文）に基づき、各請求行の事実根拠・証拠指定・法的根拠、およびヘッダの原告・被告記載を検証します。
- **条件付き必須項目と一意性検証（`PL-004`、`PL-006`、`PL-007`）**：金額欄が記入された給付請求にのみ履行期限の記載を求め（確認訴訟での誤検知を防止）、請求連番の一意性確認と `TBD`、`XXX`、`【待填】` などのプレースホルダ検出を行います。
- **引用検証済みルールセット**：直接条文ルール 4 件（`PL-001`、`PL-002`、`PL-003`、`PL-005`）と原則導出ルール 3 件（`PL-004`、`PL-006`、`PL-007`）を `check:citations` で `rules/evidence/` と照合済みです。
- **スキップ項目の明示**：無効化または前提条件不適合のルールは理由付きで `skipped` に記録され、暗黙の合格扱いを防ぎます。
- **完全オフライン・副作用ゼロ**：純粋 ESM でネットワーク通信・モデル呼び出し・元ファイル変更を行いません。

## 動作の仕組み

![dsh-pleading-draft ワークフロー図](docs/assets/dsh-pleading-draft-flow-v5-light.svg)

単一ツール `pleading_draft` を登録します。ローカルファイル（`file`）またはインラインテキスト（`material`）から JSON/YAML チェックリストを読み込み、元の列名を保持したまま `PL-001`–`PL-007` を評価し、構造化された `issues` と `skipped` を返します。

## コマンド・ツール・UI

| ツール名 | 用途 | 主なパラメータ |
|---|---|---|
| `pleading_draft` | 訴状要素チェックリストに対して `PL-001`–`PL-007` の網羅性・整合性チェックを実行 | `file`, `material` |

全設定キー、7 ルール詳細、YAML スキーマ例は [docs/configuration.md](docs/configuration.md) を参照してください。独自パネルやスラッシュコマンドは追加せず、標準の DSH ツールカードで表示されます。

## 設定

5 つのプラグイン設定キー（`rulesFile`、`disabledRules`、`onlyRules`、`skipNotes`、`timeoutMs`）は `cordis.yml` / プロファイルパッチで調整可能です。ルール固有パラメータは `rules/pleading-draft.yaml` に定義されています。詳細は [docs/configuration.md](docs/configuration.md) を参照してください。

## セキュリティ境界・権限・既知の制限

- **権限宣言**：ユーザー指定のローカルファイル読み取りのみ（`writes: []`、`network: false`、`external: []`）。通信・モデル呼び出し・ディスク書き込みは一切行いません。
- **法的判断の境界**：形式的な要素の網羅性のみを確認します。請求認容の見込み、時効、管轄、引用条文の現行効力、立証の十分性は判断しません。実体判断は弁護士および裁判所が行います。
- **表現ガードと免責**：適法性の断定を避ける表現ガードと免責文を常に出力に付与します。

## 互換性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（`0.4.1-alpha.1` PTC デフォルトモード対応）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **パッケージマネージャ**：`pnpm@11.28.5`
- **実行環境**：Windows / macOS / Linux で完全オフライン動作

## 拡張と応用

- **ヘッダ必須項目の拡張**：`rules/pleading-draft.yaml` を複製し、`PL-005` の `fields` に `cause` や `court` を追加して `rulesFile` で読み込みます。
- **訴訟ワークフロー連携**：`dsh-evidence-check` や `dsh-lawcite-adapter` と組み合わせることで、訴状要素・証拠目録・法令引用形式を一貫して点検できます。

## FAQ

**Q：金額のない確認請求で `PL-004` の履行期限不足が誤検知されますか？**
A：されません。`PL-004` は `amount` 列に値がある場合のみ発動します。

**Q：`PL-003` は引用された法令が現行有効かも検証しますか？**
A：しません。`PL-003` は `legalBasis` 列が空でないことのみを確認します。引用形式の確認には `dsh-lawcite-adapter` を併用してください。

**Q：ルールセットが条文を捏造することはありませんか？**
A：ありません。各ルールは出典メタデータと逐語抜粋を持ち、CI の `pnpm run check:citations` が `rules/evidence/` と照合します。

## エコシステムと相互運用

`dsh-pleading-draft` は PerryLink DeepSeek Harness プラグインファミリーの一員であり、`dsh-evidence-check`、`dsh-contract-stance`、`dsh-lawcite-adapter` と連携します。一覧は [docs/family.md](docs/family.md) をご覧ください。

## 開発とライセンス

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` は `typecheck`、`test`、`check:citations`、`check:readmes`、`verify:self-contained`、`check:lockfile` を順次実行します。詳細は [TROUBLESHOOTING.md](TROUBLESHOOTING.md)、[CHANGELOG.md](CHANGELOG.md)、[SECURITY.md](SECURITY.md) を参照してください。ライセンスは [Apache-2.0](LICENSE) です。

<!-- automd:footer -->
© PerryLink · [Apache-2.0](LICENSE)
<!-- /automd:footer -->
