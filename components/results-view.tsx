'use client'

import { useRef, useState, type KeyboardEvent } from 'react'
import { ClipboardList, FileText, MessageSquareMore, TriangleAlert } from 'lucide-react'
import { findQuoteRange } from '@/lib/normalize'
import type { AnalyzeResponse, FallbackReason, ScopeItem } from '@/lib/types'
import { cn } from '@/lib/utils'
import { BriefEditor } from './brief-editor'
import { ClientQuestions } from './client-questions'
import { MetricsBar } from './metrics-bar'
import { OriginalMessage, type ActiveHighlight } from './original-message'
import { ScopeBreakdown } from './scope-breakdown'

const TABS = [
  { id: 'scope', label: 'Scope Breakdown', Icon: ClipboardList },
  { id: 'brief', label: 'Brief & Checklist', Icon: FileText },
  { id: 'questions', label: 'Client Questions', Icon: MessageSquareMore },
] as const
type TabId = (typeof TABS)[number]['id']

const FALLBACK_COPY: Record<FallbackReason, string> = {
  missing_api_key: 'AI extraction is not configured on this server.',
  rate_limited: 'AI extraction is temporarily rate-limited.',
  ai_failed: 'AI extraction did not return a valid result after a retry.',
}

export function ResultsView({ result }: { result: AnalyzeResponse }) {
  const [tab, setTab] = useState<TabId>('scope')
  const [showVague, setShowVague] = useState(true)
  const [active, setActive] = useState<ActiveHighlight | null>(null)
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([])

  const selectItem = (item: ScopeItem) => {
    if (active?.itemId === item.id) {
      setActive(null)
      return
    }
    setActive({
      itemId: item.id,
      title: item.title,
      range: item.quote ? findQuoteRange(result.message, item.quote) : null,
    })
  }

  const onTabKeyDown = (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let next = index
    if (e.key === 'ArrowRight') next = (index + 1) % TABS.length
    else if (e.key === 'ArrowLeft') next = (index - 1 + TABS.length) % TABS.length
    else if (e.key === 'Home') next = 0
    else if (e.key === 'End') next = TABS.length - 1
    else return
    e.preventDefault()
    setTab(TABS[next].id)
    tabRefs.current[next]?.focus()
  }

  return (
    <div className="flex flex-col gap-4">
      {result.mode === 'fallback' && (
        <div
          role="status"
          className="flex items-start gap-3 rounded-xl border border-warning/30 bg-warning-soft px-4 py-3 text-sm leading-relaxed text-warning"
        >
          <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <p>
            <span className="font-semibold">Rule-based mode active.</span>{' '}
            {result.fallbackReason ? FALLBACK_COPY[result.fallbackReason] : 'AI extraction is temporarily unavailable.'}{' '}
            Nothing is marked Confirmed — vague terms, missing decisions and starter questions below
            come from the deterministic rule engine.
          </p>
        </div>
      )}

      <MetricsBar result={result} />

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <OriginalMessage
          message={result.message}
          vagueTerms={result.vagueTerms}
          showVague={showVague}
          onToggleVague={() => setShowVague((v) => !v)}
          active={active}
          onClearActive={() => setActive(null)}
        />

        <section aria-label="Analysis results" className="rounded-xl border bg-card shadow-sm">
          <div role="tablist" aria-label="Result views" className="flex overflow-x-auto border-b px-2">
            {TABS.map(({ id, label, Icon }, i) => {
              const selected = tab === id
              return (
                <button
                  key={id}
                  ref={(el) => {
                    tabRefs.current[i] = el
                  }}
                  id={`tab-${id}`}
                  role="tab"
                  type="button"
                  aria-selected={selected}
                  aria-controls={`panel-${id}`}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => setTab(id)}
                  onKeyDown={(e) => onTabKeyDown(e, i)}
                  className={cn(
                    '-mb-px inline-flex shrink-0 items-center gap-2 border-b-2 px-3 py-3 text-sm font-medium transition-colors',
                    selected
                      ? 'border-primary text-foreground'
                      : 'border-transparent text-muted-foreground hover:text-foreground',
                  )}
                >
                  <Icon className={cn('size-4', selected && 'text-primary')} aria-hidden="true" />
                  {label}
                </button>
              )
            })}
          </div>

          {TABS.map(({ id }) => (
            <div
              key={id}
              id={`panel-${id}`}
              role="tabpanel"
              aria-labelledby={`tab-${id}`}
              hidden={tab !== id}
              tabIndex={0}
              className="p-4 focus-visible:outline-none sm:p-5"
            >
              {id === 'scope' && (
                <ScopeBreakdown
                  items={result.items}
                  activeItemId={active?.itemId ?? null}
                  onSelect={selectItem}
                />
              )}
              {id === 'brief' && (
                <BriefEditor initialBrief={result.brief} initialDeliverables={result.deliverables} />
              )}
              {id === 'questions' && <ClientQuestions initialQuestions={result.questions} />}
            </div>
          ))}
        </section>
      </div>
    </div>
  )
}
