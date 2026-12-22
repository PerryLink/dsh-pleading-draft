# dsh-pleading-draft 配置与规则参考

本文档汇总 `dsh-pleading-draft` 的插件配置键、规则级参数、7 条内置规则明细及起诉状要素核对表格式契约。

## 插件配置键（`src/config.ts`）

| 键 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `rulesFile` | `string` | `rules/pleading-draft.yaml` | 规则库文件路径（相对插件包根目录） |
| `disabledRules` | `string[]` | `[]` | 要停用的规则 ID 列表；停用规则会列入 `skipped` |
| `onlyRules` | `string[]` | `[]` | 仅执行指定的规则 ID；留空表示执行全部规则 |
| `skipNotes` | `string` | `""` | 附加到每条 `skipped` 说明后的备注 |
| `timeoutMs` | `number` | `120000` | 工具协作式超时预算（毫秒） |

### Profile Patch 覆盖示例

```yaml
- insert:
    - id: dsh-pleading-draft
      name: dsh-pleading-draft
      config:
        disabledRules: [PL-006]
        timeoutMs: 180000
```

## 内置规则清单（`rules/pleading-draft.yaml`）

依据《中华人民共和国民事诉讼法》（1991 年通过，经 2007、2012、2017、2021、2023 年五次修正；现行条号据 2021 及 2023 年修正文本核对）。

| 规则 ID | 核对内容 | 严重级 | 依据类别 |
|---|---|---|---|
| `PL-001` | 每项诉请写明事实依据（`fact`） | `warn` | `direct` |
| `PL-002` | 每项诉请指明证据（`evidence`） | `warn` | `direct` |
| `PL-003` | 每项诉请写明法律依据（`legalBasis`） | `warn` | `direct` |
| `PL-004` | 填写了金额的诉请同时写明履行期限 | `warn` | `derived-from-principle` |
| `PL-005` | 表头写明原告与被告 | `warn` | `direct` |
| `PL-006` | 请求要素序号在表内唯一 | `warn` | `derived-from-principle` |
| `PL-007` | 诉请栏不含未替换模板占位符（`【`、`】`、`{{`、`}}`、`XXX`、`待填`、`TBD` 等） | `warn` | `derived-from-principle` |

### 规则级参数

- **`PL-004` (`conditionField` / `requiredFields`)**：默认金额栏有值时要求同时填写履行期限栏（确认之诉无金额则不触发）。
- **`PL-005` (`fields`)**：表头必填字段，默认原告与被告，可按需追加案由与受诉法院。
- **`PL-007` (`terms`)**：模板占位符词表。

## 材料格式（JSON / YAML）

```yaml
caseNo: （2026）某民初 1234 号
court: 某某人民法院
plaintiff: 原告某某公司
defendant: 被告某某公司
cause: 买卖合同纠纷
rows:
  - { 序号: '1', 请求要素: 本金给付请求,
      诉讼请求: 判令被告支付货款本金人民币 1,250,000 元,
      事实依据: 双方于 2025 年 3 月 10 日签订买卖合同，原告已按约交付货物，被告未按期付款,
      证据: 证1、证2、证3, 法律依据: 《中华人民共和国民法典》第五百七十七条,
      金额: '1250000', 期限: 本判决生效之日起十日内 }
```
