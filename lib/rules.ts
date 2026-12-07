import {
  CORE_CATEGORIES,
  TO_BE_CONFIRMED,
  type BriefDraft,
  type ClientQuestion,
  type CoreCategory,
  type Priority,
  type ScopeItem,
  type VagueTerm,
} from './types'

interface VagueRule {
  term: string
  pattern: RegExp
  reason: string
}

const VAGUE_RULES: VagueRule[] = [
  { term: 'modern', pattern: /\bmodern\b/gi, reason: 'Subjective style word — "modern" means different things to every client. Ask for reference sites.' },
  { term: 'clean', pattern: /\bclean\b/gi, reason: 'Subjective aesthetic with no measurable standard; invites endless design revisions.' },
  { term: 'simple', pattern: /\bsimple\b/gi, reason: '"Simple" often hides real complexity; scope can grow while the expectation stays "simple".' },
  { term: 'ASAP', pattern: /\basap\b/gi, reason: 'No actual date. Urgency without a deadline makes planning and pricing impossible.' },
  { term: 'quickly', pattern: /\b(quickly|quick)\b/gi, reason: 'Speed expectation without a date; leads to mismatched delivery expectations.' },
  { term: 'user-friendly', pattern: /\buser[\s-]?friendly\b/gi, reason: 'No acceptance criteria. Define target users, devices and key tasks instead.' },
  { term: 'fast', pattern: /\bfast\b/gi, reason: 'Could mean page speed or delivery speed — neither has a measurable target.' },
  { term: 'professional', pattern: /\bprofessional\b/gi, reason: 'Subjective quality bar; needs examples or brand guidelines to be actionable.' },
  { term: 'small', pattern: /\bsmall\b/gi, reason: '"Small" understates scope; the number of screens, roles and features is undefined.' },
  { term: 'basic', pattern: /\bbasic\b/gi, reason: '"Basic" has no feature list; client and freelancer will picture different features.' },
  { term: 'nice', pattern: /\bnice\b/gi, reason: 'Purely subjective; cannot be used to sign off work.' },
  { term: 'jaldi', pattern: /\bjaldi\b/gi, reason: '"Jaldi" (quickly) signals urgency with no concrete date.' },
  { term: 'good-looking', pattern: /\bgood[\s-]?looking\b/gi, reason: 'Subjective visual expectation; agree on references or a style guide first.' },
]

export function findVagueTerms(text: string): VagueTerm[] {
  const found: VagueTerm[] = []
  for (const rule of VAGUE_RULES) {
    for (const match of text.matchAll(rule.pattern)) {
      if (match.index === undefined) continue
      found.push({ term: rule.term, match: match[0], index: match.index, reason: rule.reason })
    }
  }
  found.sort((a, b) => a.index - b.index)
  const nonOverlapping: VagueTerm[] = []
  let lastEnd = -1
  for (const term of found) {
    if (term.index >= lastEnd) {
      nonOverlapping.push(term)
      lastEnd = term.index + term.match.length
    }
  }
  return nonOverlapping
}

interface CategoryRule {
  signal: RegExp
  missingDetail: string
  question: string
  questionReason: string
  priority: Priority
}

export const CATEGORY_RULES: Record<CoreCategory, CategoryRule> = {
  'Pages/Features': {
    signal: /\b(\d+[\s-]?pages?|pages?|home\s?page|menu|contact form|gallery|booking|admin|dashboard|blog|login|sign[\s-]?up|checkout|cart|portfolio|time slots?|confirmation|landing page|features?)\b/i,
    missingDetail: 'No concrete list of pages, screens or features was given.',
    question: 'Can you list every page or screen you need, and the key features on each?',
    questionReason: 'Without a page/feature list there is no fixed scope to price or deliver against.',
    priority: 'High',
  },
  'Content & Asset Ownership': {
    signal: /\b(content|copy(writing)?|photos?|images?|logo|assets?|brand(ing)?|text|we will provide|we'll provide|i will provide|i'll provide)\b/i,
    missingDetail: 'It is not stated who provides text, photos, logo or other content.',
    question: 'Who will provide the text, photos and logo — and by when will they be ready?',
    questionReason: 'Missing content is the most common cause of delayed launches.',
    priority: 'Medium',
  },
  'Concrete Deadline': {
    signal: /\b(\d{1,2}(st|nd|rd|th)?\s+(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*|(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s+\d{1,2}|\d{1,2}[/.-]\d{1,2}([/.-]\d{2,4})?|by (monday|tuesday|wednesday|thursday|friday|saturday|sunday)|within \d+ (days?|weeks?|months?)|in \d+ (days?|weeks?|months?)|next (week|month)|end of (the )?(week|month)|deadline|launch)\b/i,
    missingDetail: 'No concrete deadline or launch date is given.',
    question: 'What is the exact launch date, and is it fixed or flexible?',
    questionReason: 'A real date is needed to plan milestones and confirm availability.',
    priority: 'High',
  },
  'Definition of Done': {
    signal: /\b(acceptance|sign[\s-]?off|approv(al|e)|done when|definition of done|revisions?|rounds? of|handover|go live|testing)\b/i,
    missingDetail: 'There is no agreed definition of when the project counts as finished.',
    question: 'How will we know the project is finished — what must work, and how many revision rounds are included?',
    questionReason: 'Without acceptance criteria, the project can never formally close.',
    priority: 'Medium',
  },
  Budget: {
    signal: /(\$\s?\d|₹\s?\d|€\s?\d|£\s?\d|\b\d+\s?(usd|inr|rs\.?|rupees|eur|gbp|k)\b|\bbudget\b|\bprice\b|\bcost\b|\bpay(ment)?\b)/i,
    missingDetail: 'No budget or budget range is mentioned.',
    question: 'What budget range do you have in mind for this project?',
    questionReason: 'Budget decides which features are realistic.',
    priority: 'High',
  },
  'Hosting/Domain': {
    signal: /\b(host(ing|ed)?|domain|server|vercel|netlify|aws|godaddy|cpanel|dns|ssl)\b/i,
    missingDetail: 'Hosting and domain ownership are not mentioned.',
    question: 'Do you already own a domain and hosting, or should I set them up (and who pays for them)?',
    questionReason: 'Hosting and domain costs and ownership must be clear before launch.',
    priority: 'Low',
  },
  'Technical Constraints': {
    signal: /\b(wordpress|shopify|react|next\.?js|wix|webflow|php|laravel|node|cms|integrat\w*|api|stripe|razorpay|payment gateway|instagram|google calendar|calendly|seo|mobile[\s-]?friendly|responsive|gdpr|hipaa|tech stack)\b/i,
    missingDetail: 'No platform, integrations or technical constraints are specified.',
    question: 'Are there any required platforms, integrations (payments, calendar, social) or technical constraints?',
    questionReason: 'Integrations and platform choices change effort significantly.',
    priority: 'Medium',
  },
}

const FEATURE_KEYWORDS: { pattern: RegExp; label: string }[] = [
  { pattern: /\b(\d+)[\s-]?pages?\b/i, label: 'Pages as listed by client ($1 pages)' },
  { pattern: /\bportfolio\b/i, label: 'Portfolio section' },
  { pattern: /\badmin\b/i, label: 'Admin area' },
  { pattern: /\bmenu\b/i, label: 'Online menu' },
  { pattern: /\bcontact form\b/i, label: 'Contact form' },
  { pattern: /\binstagram\b/i, label: 'Instagram gallery / feed' },
  { pattern: /\bgallery\b/i, label: 'Gallery' },
  { pattern: /\bbooking\b/i, label: 'Booking flow' },
  { pattern: /\btime slots?\b/i, label: 'Time-slot selection' },
  { pattern: /\bconfirmation\b/i, label: 'Booking confirmation' },
  { pattern: /\bblog\b/i, label: 'Blog' },
  { pattern: /\b(login|sign[\s-]?up)\b/i, label: 'User accounts / login' },
  { pattern: /\b(checkout|cart)\b/i, label: 'Checkout / cart' },
  { pattern: /\bmobile[\s-]?friendly|responsive\b/i, label: 'Responsive mobile layout' },
]

export function extractDeliverables(text: string): string[] {
  const out: string[] = []
  for (const { pattern, label } of FEATURE_KEYWORDS) {
    const m = text.match(pattern)
    if (!m) continue
    const resolved = label.replace('$1', m[1] ?? '')
    if (resolved === 'Gallery' && out.includes('Instagram gallery / feed')) continue
    out.push(resolved)
  }
  return out
}

/** Rule-only scan of the 7 core categories. Rules can detect signals but never confirm a decision. */
export function scanCategories(text: string): ScopeItem[] {
  return CORE_CATEGORIES.map((category, index) => {
    const rule = CATEGORY_RULES[category]
    const match = text.match(rule.signal)
    if (match) {
      return {
        id: `rule-cat-${index}`,
        category,
        title: `${category}: mentioned, not specified`,
        detail: `A signal was found ("${match[0]}"), but the specifics still need explicit client confirmation.`,
        status: 'Unclear',
        quote: match[0],
        source: 'rule',
        quoteVerified: true,
        downgradedByGuardrail: false,
      }
    }
    return {
      id: `rule-cat-${index}`,
      category,
      title: `${category}: not mentioned`,
      detail: rule.missingDetail,
      status: 'Missing',
      quote: '',
      source: 'rule',
      quoteVerified: false,
      downgradedByGuardrail: false,
    }
  })
}

export function missingCategoryItem(category: CoreCategory): ScopeItem {
  const index = CORE_CATEGORIES.indexOf(category)
  return {
    id: `rule-missing-${index}`,
    category,
    title: `${category}: not mentioned`,
    detail: CATEGORY_RULES[category].missingDetail,
    status: 'Missing',
    quote: '',
    source: 'rule',
    quoteVerified: false,
    downgradedByGuardrail: false,
  }
}

export function vagueTermItems(terms: VagueTerm[]): ScopeItem[] {
  return terms.map((t, i) => ({
    id: `rule-vague-${i}`,
    category: 'Vague wording',
    title: `Vague term: "${t.match}"`,
    detail: t.reason,
    status: 'Unclear',
    quote: t.match,
    source: 'rule',
    quoteVerified: true,
    downgradedByGuardrail: false,
  }))
}

export function ruleQuestions(items: ScopeItem[], terms: VagueTerm[]): ClientQuestion[] {
  const questions: ClientQuestion[] = []
  for (const item of items) {
    if (item.source !== 'rule' || item.category === 'Vague wording' || item.category === 'Other') continue
    if (item.status === 'Confirmed') continue
    const rule = CATEGORY_RULES[item.category]
    questions.push({
      id: `q-${item.id}`,
      priority: rule.priority,
      question: rule.question,
      reason: rule.questionReason,
    })
  }
  const seen = new Set<string>()
  for (const t of terms) {
    if (seen.has(t.term) || seen.size >= 4) continue
    seen.add(t.term)
    questions.push({
      id: `q-vague-${t.term}`,
      priority: 'Medium',
      question: `When you say "${t.match}", what exactly do you mean? Could you share 2–3 examples you like?`,
      reason: `"${t.match}" is subjective and can't be used to sign off the work.`,
    })
  }
  return sortQuestions(questions)
}

const PRIORITY_ORDER: Record<Priority, number> = { High: 0, Medium: 1, Low: 2 }

export function sortQuestions(questions: ClientQuestion[]): ClientQuestion[] {
  return [...questions].sort((a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority])
}

export function emptyBrief(): BriefDraft {
  return {
    goal: TO_BE_CONFIRMED,
    timeline: TO_BE_CONFIRMED,
    contentOwner: TO_BE_CONFIRMED,
    budget: TO_BE_CONFIRMED,
    hostingTech: TO_BE_CONFIRMED,
    definitionOfDone: TO_BE_CONFIRMED,
  }
}
