import { findQuoteRange } from './normalize'
import {
  BRIEF_FIELDS,
  TO_BE_CONFIRMED,
  type BriefDraft,
  type BriefField,
  type GuardrailStats,
  type ScopeItem,
} from './types'

export const DOWNGRADE_NOTE = 'Auto-downgraded: quote not found verbatim in original message.'

export function isQuoteVerbatim(original: string, quote: string): boolean {
  return quote.trim().length > 0 && findQuoteRange(original, quote) !== null
}

/**
 * Deterministic guardrail: every "Confirmed" item must carry a non-empty quote that
 * appears verbatim (case/whitespace-normalized) in the original message, otherwise
 * it is downgraded to "Unclear".
 */
export function verifyItems(original: string, items: ScopeItem[]): ScopeItem[] {
  return items.map((item) => {
    const quoteVerified = isQuoteVerbatim(original, item.quote)
    if (item.status === 'Confirmed' && !quoteVerified) {
      return {
        ...item,
        status: 'Unclear',
        quoteVerified: false,
        downgradedByGuardrail: true,
        guardrailNote: DOWNGRADE_NOTE,
      }
    }
    return { ...item, quoteVerified }
  })
}

export type BriefCandidate = Partial<Record<BriefField, { value: string; itemId: string } | null>>

/** A brief field survives only if it points at an item that is still Confirmed after verification. */
export function enforceBrief(candidate: BriefCandidate, verifiedItems: ScopeItem[]): BriefDraft {
  const confirmedIds = new Set(
    verifiedItems.filter((i) => i.status === 'Confirmed' && i.quoteVerified).map((i) => i.id),
  )
  const brief = {} as BriefDraft
  for (const field of BRIEF_FIELDS) {
    const entry = candidate[field]
    const value = entry?.value?.trim()
    brief[field] = entry && value && confirmedIds.has(entry.itemId) ? value : TO_BE_CONFIRMED
  }
  return brief
}

export function computeStats(items: ScopeItem[]): GuardrailStats {
  const confirmed = items.filter((i) => i.status === 'Confirmed')
  const verifiedQuotesCount = confirmed.filter((i) => i.quoteVerified).length
  const downgradedCount = items.filter((i) => i.downgradedByGuardrail).length
  const totalConfirmed = confirmed.length
  return {
    totalConfirmed,
    verifiedQuotesCount,
    downgradedCount,
    verifiedPercentage:
      totalConfirmed === 0 ? 100 : Math.round((verifiedQuotesCount / totalConfirmed) * 100),
  }
}
