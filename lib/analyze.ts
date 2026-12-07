import type { LlmResult } from './gemini'
import {
  emptyBrief,
  extractDeliverables,
  findVagueTerms,
  missingCategoryItem,
  ruleQuestions,
  scanCategories,
  sortQuestions,
  vagueTermItems,
} from './rules'
import { CORE_CATEGORIES, type AnalyzeResponse, type FallbackReason, type ScopeItem } from './types'
import { computeStats, enforceBrief, verifyItems } from './verifyQuotes'

export function buildFallbackResponse(message: string, reason: FallbackReason): AnalyzeResponse {
  const vagueTerms = findVagueTerms(message)
  const items = [...scanCategories(message), ...vagueTermItems(vagueTerms)]
  return {
    mode: 'fallback',
    fallbackReason: reason,
    message,
    items,
    vagueTerms,
    brief: emptyBrief(),
    deliverables: extractDeliverables(message),
    questions: ruleQuestions(items, vagueTerms),
    stats: computeStats(items),
  }
}

export function buildAiResponse(message: string, llm: LlmResult): AnalyzeResponse {
  const vagueTerms = findVagueTerms(message)

  const aiItems: ScopeItem[] = llm.items.map((item) => ({
    ...item,
    id: `ai-${item.id}`,
    source: 'ai',
    quoteVerified: false,
    downgradedByGuardrail: false,
  }))
  const verified = verifyItems(message, aiItems)

  const covered = new Set(verified.map((i) => i.category))
  const gapFillers = CORE_CATEGORIES.filter((c) => !covered.has(c)).map(missingCategoryItem)
  const items = [...verified, ...gapFillers, ...vagueTermItems(vagueTerms)]

  const briefCandidate = Object.fromEntries(
    Object.entries(llm.briefDraft).map(([field, entry]) => [
      field,
      entry ? { value: entry.value, itemId: `ai-${entry.itemId}` } : null,
    ]),
  )

  const questions =
    llm.questions.length > 0
      ? sortQuestions(llm.questions.map((q, i) => ({ ...q, id: `q-ai-${i}` })))
      : ruleQuestions(items, vagueTerms)

  return {
    mode: 'ai',
    message,
    items,
    vagueTerms,
    brief: enforceBrief(briefCandidate, verified),
    deliverables: llm.deliverables.length > 0 ? llm.deliverables : extractDeliverables(message),
    questions,
    stats: computeStats(items),
  }
}
