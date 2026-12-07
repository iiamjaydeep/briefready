'use client'

import { useEffect, useMemo, useRef } from 'react'
import { Highlighter, MessageSquareQuote, X } from 'lucide-react'
import type { VagueTerm } from '@/lib/types'
import { cn } from '@/lib/utils'

export interface ActiveHighlight {
  itemId: string
  title: string
  range: { start: number; end: number } | null
}

interface Segment {
  text: string
  vague: VagueTerm | null
  active: boolean
  activeStart: boolean
}

/** Splits text at every highlight boundary so we can render plain React spans (no innerHTML). */
function buildSegments(
  text: string,
  vagueTerms: VagueTerm[],
  showVague: boolean,
  range: { start: number; end: number } | null,
): Segment[] {
  const cuts = new Set<number>([0, text.length])
  if (showVague) {
    for (const t of vagueTerms) {
      cuts.add(t.index)
      cuts.add(t.index + t.match.length)
    }
  }
  if (range) {
    cuts.add(range.start)
    cuts.add(range.end)
  }
  const points = [...cuts].filter((p) => p >= 0 && p <= text.length).sort((a, b) => a - b)

  const segments: Segment[] = []
  for (let i = 0; i < points.length - 1; i++) {
    const start = points[i]
    const end = points[i + 1]
    if (start === end) continue
    const vague = showVague
      ? (vagueTerms.find((t) => start >= t.index && end <= t.index + t.match.length) ?? null)
      : null
    const active = range !== null && start >= range.start && end <= range.end
    segments.push({
      text: text.slice(start, end),
      vague,
      active,
      activeStart: active && start === range?.start,
    })
  }
  return segments
}

interface OriginalMessageProps {
  message: string
  vagueTerms: VagueTerm[]
  showVague: boolean
  onToggleVague: () => void
  active: ActiveHighlight | null
  onClearActive: () => void
}

export function OriginalMessage({
  message,
  vagueTerms,
  showVague,
  onToggleVague,
  active,
  onClearActive,
}: OriginalMessageProps) {
  const activeRef = useRef<HTMLElement | null>(null)
  const segments = useMemo(
    () => buildSegments(message, vagueTerms, showVague, active?.range ?? null),
    [message, vagueTerms, showVague, active],
  )

  useEffect(() => {
    if (active?.range && activeRef.current) {
      activeRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
  }, [active])

  return (
    <section
      aria-labelledby="original-heading"
      className="flex flex-col rounded-xl border bg-card shadow-sm lg:sticky lg:top-4 lg:max-h-[calc(100vh-2rem)]"
    >
      <header className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-3">
        <h2 id="original-heading" className="flex items-center gap-2 text-sm font-semibold text-foreground">
          <MessageSquareQuote className="size-4 text-primary" aria-hidden="true" />
          Original Client Message
        </h2>
        <button
          type="button"
          onClick={onToggleVague}
          aria-pressed={showVague}
          className={cn(
            'inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors',
            showVague
              ? 'border-warning/40 bg-warning-soft text-warning'
              : 'bg-card text-muted-foreground hover:bg-muted',
          )}
        >
          <Highlighter className="size-3.5" aria-hidden="true" />
          {showVague ? 'Hide' : 'Show'} vague terms ({vagueTerms.length})
        </button>
      </header>

      {active && (
        <div
          className="flex items-start justify-between gap-2 border-b bg-accent px-4 py-2 text-xs text-accent-foreground"
          role="status"
        >
          <p className="leading-relaxed">
            {active.range ? (
              <>
                Highlighting quote for <span className="font-semibold">{active.title}</span>
              </>
            ) : (
              <>
                <span className="font-semibold">{active.title}</span> has no verbatim quote in this message.
              </>
            )}
          </p>
          <button
            type="button"
            onClick={onClearActive}
            className="rounded p-0.5 hover:bg-primary/10"
            aria-label="Clear highlight"
          >
            <X className="size-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      <div className="overflow-y-auto px-4 py-4">
        <p className="whitespace-pre-wrap break-words text-[15px] leading-relaxed text-foreground">
          {segments.map((seg, i) => {
            if (seg.active) {
              return (
                <mark
                  key={i}
                  ref={seg.activeStart ? (el) => { activeRef.current = el } : undefined}
                  className="rounded-sm bg-primary px-0.5 text-primary-foreground"
                >
                  {seg.text}
                </mark>
              )
            }
            if (seg.vague) {
              return (
                <mark
                  key={i}
                  title={seg.vague.reason}
                  className="rounded-sm bg-highlight px-0.5 text-foreground underline decoration-warning decoration-dotted underline-offset-4"
                >
                  {seg.text}
                </mark>
              )
            }
            return <span key={i}>{seg.text}</span>
          })}
        </p>
      </div>

      {showVague && vagueTerms.length > 0 && (
        <footer className="border-t px-4 py-3">
          <p className="text-xs leading-relaxed text-muted-foreground">
            <mark className="rounded-sm bg-highlight px-1 text-foreground">Underlined</mark> words are
            subjective or time-vague. Hover for the scope risk, or see them in Scope Breakdown.
          </p>
        </footer>
      )}
    </section>
  )
}
