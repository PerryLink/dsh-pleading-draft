import { describe, it, expect } from 'vitest';
import {
  evaluatePleadingDraft,
  checkRuleFreshness,
  PLEADING_DRAFT_RULES,
} from '../src/v2-compliance-v2.js';

describe('dsh-pleading-draft v2 compliance module', () => {
  it('passes complete offline pleading draft within limitation period', () => {
    const res = evaluatePleadingDraft(
      {
        courtName: '某市基层人民法院',
        plaintiffName: '原告甲公司',
        defendantName: '被告乙公司',
        claims: ['判令被告支付货款及逾期利息'],
        evidenceListCount: 4,
        limitationDeadline: '2027-06-01',
        externalTransmissionRequested: false,
      },
      { now: new Date('2026-12-19T00:00:00Z') }
    );
    expect(res.offlineOnly).toBe(true);
    expect(res.passed).toBe(true);
    expect(res.findings).toHaveLength(0);
  });

  it('blocks external transmission and expired limitation', () => {
    const res = evaluatePleadingDraft(
      {
        courtName: '',
        plaintiffName: '原告甲',
        defendantName: '被告乙',
        claims: [],
        limitationDeadline: '2025-12-01',
        externalTransmissionRequested: true,
      },
      { now: new Date('2026-12-19T00:00:00Z') }
    );
    expect(res.passed).toBe(false);
    expect(res.findings.some((f) => f.field === 'externalTransmissionRequested')).toBe(true);
    expect(res.findings.some((f) => f.field === 'limitationDeadline')).toBe(true);
  });

  it('flags stale high-volatility legal rules beyond 90 days', () => {
    const warnings = checkRuleFreshness(PLEADING_DRAFT_RULES, new Date('2027-04-01T00:00:00Z'));
    expect(warnings.length).toBeGreaterThan(0);
    expect(warnings[0]).toContain('90');
  });
});
