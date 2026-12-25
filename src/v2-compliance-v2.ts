export type FindingSource = 'deterministic_rule' | 'semantic_llm';
export type RuleSeverity = 'error' | 'warning' | 'info';
export type VolatilityLevel = 'high' | 'medium' | 'low';

export interface ComplianceRuleMeta {
  ruleId: string;
  title: string;
  severity: RuleSeverity;
  volatility: VolatilityLevel;
  effectiveDate: string;
  reviewedAt: string;
}

export interface ComplianceFinding {
  ruleId: string;
  title: string;
  severity: RuleSeverity;
  source: FindingSource;
  message: string;
  field?: string;
}

export interface PleadingDraftPayload {
  courtName?: string;
  plaintiffName?: string;
  defendantName?: string;
  claims?: readonly string[];
  evidenceListCount?: number;
  limitationDeadline?: string;
  externalTransmissionRequested?: boolean;
}

export interface ComplianceEvaluationResult {
  plugin: 'dsh-pleading-draft';
  schemaVersion: 'compliance-result/v2';
  evaluatedAt: string;
  offlineOnly: true;
  passed: boolean;
  freshnessWarnings: string[];
  findings: ComplianceFinding[];
  disclaimer: string;
}

const VOLATILITY_DAYS: Record<VolatilityLevel, number> = {
  high: 90,
  medium: 180,
  low: 365,
};

export const PLEADING_DRAFT_RULES: readonly ComplianceRuleMeta[] = [
  {
    ruleId: 'PLD-001',
    title: '诉状要素（管辖法院、当事人与诉讼请求）完整性校验',
    severity: 'error',
    volatility: 'high',
    effectiveDate: '2026-01-01',
    reviewedAt: '2026-11-20',
  },
  {
    ruleId: 'PLD-002',
    title: '诉讼时效与当事人敏感信息离线保护校验',
    severity: 'error',
    volatility: 'high',
    effectiveDate: '2026-01-01',
    reviewedAt: '2026-11-20',
  },
] as const;

export function checkRuleFreshness(
  rules: readonly ComplianceRuleMeta[],
  referenceDate: Date = new Date()
): string[] {
  const warnings: string[] = [];
  const refMs = referenceDate.getTime();
  for (const rule of rules) {
    const reviewedMs = Date.parse(rule.reviewedAt);
    if (Number.isNaN(reviewedMs)) {
      warnings.push(`${rule.ruleId}: 无法解析复核日期 ${rule.reviewedAt}`);
      continue;
    }
    const ageDays = Math.floor((refMs - reviewedMs) / 86_400_000);
    const maxDays = VOLATILITY_DAYS[rule.volatility];
    if (ageDays > maxDays) {
      warnings.push(`${rule.ruleId}: 规则已超过 ${maxDays} 天复核周期（已过 ${ageDays} 天）`);
    }
  }
  return warnings;
}

export function evaluatePleadingDraft(
  payload: PleadingDraftPayload,
  options?: { now?: Date; semanticFindings?: readonly Omit<ComplianceFinding, 'source'>[] }
): ComplianceEvaluationResult {
  const now = options?.now ?? new Date();
  const findings: ComplianceFinding[] = [];

  if (payload.externalTransmissionRequested) {
    findings.push({
      ruleId: 'PLD-002',
      title: '诉讼时效与当事人敏感信息离线保护校验',
      severity: 'error',
      source: 'deterministic_rule',
      field: 'externalTransmissionRequested',
      message: '诉讼文书包含当事人隐私与案情敏感信息，强制启用 offlineOnly 模式，禁止外传。',
    });
  }

  if (!payload.courtName || !payload.plaintiffName || !payload.defendantName) {
    findings.push({
      ruleId: 'PLD-001',
      title: '诉状要素（管辖法院、当事人与诉讼请求）完整性校验',
      severity: 'error',
      source: 'deterministic_rule',
      field: 'parties',
      message: '管辖法院、原告或被告主体信息缺失，不符合立案形式要件。',
    });
  }

  if (!payload.claims || payload.claims.length === 0) {
    findings.push({
      ruleId: 'PLD-001',
      title: '诉状要素（管辖法院、当事人与诉讼请求）完整性校验',
      severity: 'error',
      source: 'deterministic_rule',
      field: 'claims',
      message: '未列明具体诉讼请求。',
    });
  }

  if ((payload.evidenceListCount ?? 0) === 0) {
    findings.push({
      ruleId: 'PLD-001',
      title: '诉状要素（管辖法院、当事人与诉讼请求）完整性校验',
      severity: 'warning',
      source: 'deterministic_rule',
      field: 'evidenceListCount',
      message: '尚未附具证据清单，建议补充与诉请对应的证据目录。',
    });
  }

  if (payload.limitationDeadline) {
    const limitMs = Date.parse(payload.limitationDeadline);
    if (!Number.isNaN(limitMs) && limitMs < now.getTime()) {
      findings.push({
        ruleId: 'PLD-002',
        title: '诉讼时效与当事人敏感信息离线保护校验',
        severity: 'error',
        source: 'deterministic_rule',
        field: 'limitationDeadline',
        message: `诉讼时效截止日（${payload.limitationDeadline}）已过，请核实是否存在时效中止或中断事由。`,
      });
    }
  }

  if (options?.semanticFindings) {
    for (const sf of options.semanticFindings) {
      findings.push({
        ruleId: sf.ruleId,
        title: sf.title,
        severity: sf.severity,
        source: 'semantic_llm',
        message: sf.message,
        ...(sf.field !== undefined ? { field: sf.field } : {}),
      });
    }
  }

  return {
    plugin: 'dsh-pleading-draft',
    schemaVersion: 'compliance-result/v2',
    evaluatedAt: now.toISOString(),
    offlineOnly: true,
    passed: !findings.some((f) => f.severity === 'error'),
    freshnessWarnings: checkRuleFreshness(PLEADING_DRAFT_RULES, now),
    findings,
    disclaimer: '本结果仅为起诉状/答辩状起草形式预检参考，不构成正式法律意见或律师代理结论。',
  };
}

export const DRAFT_WATERMARK = 'DRAFT — UNREVIEWED';
export const AI_ASSISTED_NOTICE = 'AI 辅助生成 · 未经执业律师复核，请勿直接提交法院';

export interface PleadingExportOptions {
  /** Host-only non-LLM offline release token; LLM-supplied confirmedBy strings are ignored. */
  readonly hostReleaseToken?: string;
  readonly expectedHostReleaseToken?: string;
  readonly confirmedBy?: string;
}

export function sealPleadingExport(content: string, options: PleadingExportOptions = {}): {
  readonly watermarked: boolean;
  readonly text: string;
} {
  const canStrip =
    typeof options.hostReleaseToken === 'string' &&
    options.hostReleaseToken.length >= 16 &&
    options.hostReleaseToken === options.expectedHostReleaseToken;
  if (canStrip) {
    return { watermarked: false, text: content };
  }
  return {
    watermarked: true,
    text: `> **[${DRAFT_WATERMARK}]** ${AI_ASSISTED_NOTICE}\n\n${content}`,
  };
}
