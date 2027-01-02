# Pleading Element Check (`dsh-pleading-draft`)

An offline, local read-only DeepSeek Harness (DSH) checker for litigation attorneys and in-house counsel. Evaluates JSON or YAML pleading-element checklists against `rules/pleading-draft.yaml` (`PL-001`–`PL-007`) to surface missing factual, evidentiary, or legal bases, amount/deadline pairing gaps, missing plaintiff/defendant headers, duplicate sequence numbers, and template placeholders.

## Best For

- Pre-filing completeness review of civil pleading or application checklists.
- In-house legal teams auditing batch claim templates for leftover `TBD`/`XXX`/`【待填】` placeholders and missing payment deadlines.
- Pairing with `dsh-evidence-check` and `dsh-lawcite-adapter` for end-to-end pre-filing formal checks.

## Key Capabilities

- **Four-element completeness (`PL-001`–`PL-003`, `PL-005`)**: Checks factual basis, evidence reference, legal basis per claim row, and plaintiff/defendant header declarations.
- **Conditional deadline pairing & uniqueness (`PL-004`, `PL-006`, `PL-007`)**: Requires a performance deadline only when a monetary amount is present (avoiding false positives on declaratory claims), enforces unique sequence numbers, and flags template placeholders.
- **Citation-verified & transparent**: Rules are verified verbatim against `rules/evidence/` via `check:citations`; disabled or inapplicable rules are reported explicitly in `skipped`.

## Quick Try

```bash
dsh plugin --profile <name> add dsh-pleading-draft
```

After installing, prompt in chat:

> Run this check with the bundled sample and tell me how many issues were found and their severity levels.

## Security Boundaries & Permissions

- **Reads**: User-specified local JSON/YAML checklist files only.
- **Writes**: None (`writes: []`); source files are never modified.
- **Network / External**: `network: false`, `external: []`; no network calls and no external model invocations.
- **Legal boundary**: Reports formal checklist discrepancies only; does not assess claim merits, limitations, jurisdiction, or statutory validity, and does not constitute legal advice.
