# dsh-pleading-draft

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` PTC default mode) · Node `^24.22.3 || >=26.13.1` · Axis 1 Execution: Plugin Local-Only (zero plugin egress) · Axis 2 E2E Boundary: `Egress: Unknown (Host-Managed)` (not an `E2E-Airgapped` guarantee)
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm total downloads: **5,696** (2026-10-07 to 2026-12-21, [official API](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-pleading-draft); raw npm count incl. CI/mirrors/bots)
<!-- /automd:npm-downloads -->

## Overview

`dsh-pleading-draft` is an offline, local read-only DeepSeek Harness (DSH) plugin for litigation attorneys and in-house counsel. It reads a JSON or YAML pleading-elements checklist (case header plus one row per claim element covering sequence, claim, factual basis, evidence, legal basis, amount, and performance deadline) and evaluates rules `PL-001` through `PL-007` in `rules/pleading-draft.yaml` to surface missing elements, amount/deadline pairing gaps, missing plaintiff/defendant headers, duplicate sequence numbers, and template placeholders.

![dsh-pleading-draft tool card screenshot](docs/assets/dsh-pleading-draft-tool-card-2026-12-13.png)

## Quick Start

1. Install and enable the plugin in DSH:

```bash
dsh plugin --profile <name> add dsh-pleading-draft
```

### Try this first after install

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(Bundled sample: `samples/quickstart/input/PL-001-unsafe.json`)*


2. Run the bundled quickstart sample (`samples/quickstart/input/PL-001-unsafe.json`) in chat:

```text
Run this check with the bundled sample and tell me how many issues were found and their severity levels.
```

3. To reproduce the expected output offline from the repository directory:

```bash
pnpm run build && node samples/quickstart/run.mjs --json
```

Expected summary: `{"tool":"pleading_draft","issueCount":1,"summary":{"error":0,"warn":1,"info":0},"skippedCount":0}` (full output in `samples/quickstart/expected/result.json`).

![Quickstart screenshot](docs/assets/quickstart.png)

## Core Capabilities

- **Four-element pleading completeness (`PL-001`–`PL-003`, `PL-005`)**: Grounded in China's Civil Procedure Law (2021 / 2023 amended texts), verifies every claim row states a factual basis, points to evidence, cites a legal basis, and declares both plaintiff and defendant in the header.
- **Conditional deadline pairing & uniqueness (`PL-004`, `PL-006`, `PL-007`)**: Requires a performance deadline only on rows that declare a monetary amount (avoiding false positives on declaratory claims), enforces unique claim sequence numbers, and scans claims for template placeholders (`TBD`, `XXX`, `【待填】`, etc.).
- **Citation-verified ruleset**: Four `direct` statutory rules (`PL-001`, `PL-002`, `PL-003`, `PL-005`) and three `derived-from-principle` rules (`PL-004`, `PL-006`, `PL-007`), verified verbatim against `rules/evidence/` by `check:citations`.
- **Transparent `skipped` reporting**: Disabled or inapplicable checks are listed explicitly in `skipped` with reasons rather than passing silently.
- **Offline & zero side effects**: Pure ESM with zero network calls, zero model invocations, and zero edits to source files.

## How It Works

![dsh-pleading-draft workflow diagram](docs/assets/dsh-pleading-draft-flow-v5-light.svg)

The plugin registers a single tool, `pleading_draft`. It loads a JSON or YAML pleading checklist from `file` or inline `material`, preserves original column headers, evaluates `PL-001`–`PL-007` in `rules/pleading-draft.yaml`, and returns structured `issues` (with row/field locators, `found`, `expected`, and `fix`) alongside `skipped`.

## Commands, Tools & UI

| Tool | Purpose | Key Parameters |
|---|---|---|
| `pleading_draft` | Run `PL-001`–`PL-007` completeness and consistency checks on a pleading checklist | `file`, `material` |

See [docs/configuration.md](docs/configuration.md) for all plugin keys, the 7-rule table, rule parameters, and YAML schema examples. The plugin renders through standard DSH tool cards without adding custom UI panels or slash commands.

## Configuration

All 5 plugin keys (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`) can be configured in `cordis.yml` / profile patches. Rule-level parameters (`PL-004` conditional fields, `PL-005` required header fields, `PL-007` placeholder terms) live in `rules/pleading-draft.yaml`. See [docs/configuration.md](docs/configuration.md) for full details.

## Security Boundaries, Permissions & Known Limitations

- **Permissions**: Reads only user-specified local files (`writes: []`, `network: false`, `external: []`). Makes no network requests, calls no models, and writes nothing to disk.
- **Litigation & legal boundary**: Checks formal checklist completeness only; it does not assess whether claims will prevail, statute-of-limitations status, jurisdiction, statutory validity, or evidentiary sufficiency. Substantive legal judgment remains with counsel and the court.
- **Wording guard & disclaimer**: Output passes through a wording guard prohibiting compliance verdicts and always includes a disclaimer.

## Compatibility

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` PTC default mode)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Package Manager**: `pnpm@11.28.5`
- **Runtime**: Fully offline local execution on Windows, macOS, and Linux

## Extensions & Advanced Usage

- **Expand required header fields**: Copy `rules/pleading-draft.yaml`, add `cause` and `court` to `PL-005`'s `fields` list, and load via `rulesFile`.
- **Litigation workflow pairing**: Pair with [dsh-evidence-check](https://github.com/PerryLink/dsh-evidence-check) and [dsh-lawcite-adapter](https://github.com/PerryLink/dsh-lawcite-adapter) for end-to-end pre-filing checks across pleadings, evidence schedules, and statutory citations.

## FAQ

**Q: Will a declaratory claim without a monetary amount trigger `PL-004`?**
A: No. `PL-004` activates only when the `amount` column is populated, so non-monetary claims are not flagged for lacking a performance deadline.

**Q: Does `PL-003` verify whether the cited statute is still in force?**
A: No. `PL-003` checks only that the `legalBasis` field is non-empty; use `dsh-lawcite-adapter` to check citation formatting.

**Q: Can the ruleset fabricate statutory text?**
A: No. Every rule includes full source metadata and verbatim excerpts checked against `rules/evidence/` by `pnpm run check:citations` in CI.

## Ecosystem & Interoperability

`dsh-pleading-draft` is part of the PerryLink DeepSeek Harness plugin family (99 Apache-2.0 plugins) and complements [dsh-evidence-check](https://github.com/PerryLink/dsh-evidence-check), [dsh-contract-stance](https://github.com/PerryLink/dsh-contract-stance), and [dsh-lawcite-adapter](https://github.com/PerryLink/dsh-lawcite-adapter). See the full catalog in [docs/family.md](docs/family.md).

## Development & License

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` runs `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained`, and `check:lockfile`. See [TROUBLESHOOTING.md](TROUBLESHOOTING.md), [CHANGELOG.md](CHANGELOG.md), and [SECURITY.md](SECURITY.md) for more details. Licensed under [Apache-2.0](LICENSE).

<!-- automd:footer -->
© PerryLink · [Apache-2.0](LICENSE)
<!-- automd:footer -->
