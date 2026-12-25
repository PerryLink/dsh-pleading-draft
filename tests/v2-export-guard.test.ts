import { describe, expect, it } from 'vitest'
import { DRAFT_WATERMARK, sealPleadingExport } from '../src/v2-compliance-v2.ts'

describe('WP-04b: dsh-pleading-draft export watermark guard', () => {
  it('enforces DRAFT — UNREVIEWED watermark by default and ignores LLM confirmedBy', () => {
    const res = sealPleadingExport('民事起诉状草稿', { confirmedBy: 'Attorney LLM' })
    expect(res.watermarked).toBe(true)
    expect(res.text).toContain(DRAFT_WATERMARK)
    expect(res.text).toContain('AI 辅助生成')
  })

  it('removes watermark only with verified host-side non-LLM release token', () => {
    const token = 'host-release-pleading-2026-token'
    const res = sealPleadingExport('民事起诉状定稿', {
      hostReleaseToken: token,
      expectedHostReleaseToken: token,
    })
    expect(res.watermarked).toBe(false)
    expect(res.text).toBe('民事起诉状定稿')
  })
})
