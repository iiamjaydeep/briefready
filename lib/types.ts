export const MAX_INPUT_CHARS = 4000

export const CORE_CATEGORIES = [
  'Pages/Features',
  'Content & Asset Ownership',
  'Concrete Deadline',
  'Definition of Done',
  'Budget',
  'Hosting/Domain',
  'Technical Constraints',
] as const

export type CoreCategory = (typeof CORE_CATEGORIES)[number]
export type ItemCategory = CoreCategory | 'Vague wording' | 'Other'

export type ItemStatus = 'Confirmed' | 'Unclear' | 'Missing'
export type ItemSource = 'rule' | 'ai'
export type Priority = 'High' | 'Medium' | 'Low'

export interface ScopeItem {
  id: string
  category: ItemCategory
  title: string
  detail: string
  status: ItemStatus
  quote: string
  source: ItemSource
  quoteVerified: boolean
  downgradedByGuardrail: boolean
  guardrailNote?: string
}

export interface VagueTerm {
  term: string
  match: string
  index: number
  reason: string
}

export const BRIEF_FIELDS = [
  'goal',
  'timeline',
  'contentOwner',
  'budget',
  'hostingTech',
  'definitionOfDone',
] as const

export type BriefField = (typeof BRIEF_FIELDS)[number]
export type BriefDraft = Record<BriefField, string>

export const BRIEF_FIELD_LABELS: Record<BriefField, string> = {
  goal: 'Goal',
  timeline: 'Timeline',
  contentOwner: 'Content Owner',
  budget: 'Budget',
  hostingTech: 'Hosting / Tech',
  definitionOfDone: 'Definition of Done',
}

export const TO_BE_CONFIRMED = 'To be confirmed'

export interface ClientQuestion {
  id: string
  priority: Priority
  question: string
  reason: string
}

export interface GuardrailStats {
  totalConfirmed: number
  verifiedQuotesCount: number
  downgradedCount: number
  verifiedPercentage: number
}

export type FallbackReason = 'missing_api_key' | 'rate_limited' | 'ai_failed'

export interface AnalyzeResponse {
  mode: 'ai' | 'fallback'
  fallbackReason?: FallbackReason
  message: string
  items: ScopeItem[]
  vagueTerms: VagueTerm[]
  brief: BriefDraft
  deliverables: string[]
  questions: ClientQuestion[]
  stats: GuardrailStats
}

export interface AnalyzeError {
  error: string
}
