'use client'

import { useState } from 'react'
import { Quote, ShieldAlert } from 'lucide-react'
import type { ItemStatus, ScopeItem } from '@/lib/types'
import { cn } from '@/lib/utils'
import { SourceBadge, StatusBadge } from './badges'

type Filter = 'All' | ItemStatus
const FILTERS: Filter[] = ['All', 'Confirmed', 'Unclear', 'Missing']
const STATUS_ORDER: Record<ItemStatus, number> = { Confirmed: 0, Unclear: 1, Missing: 2 }

interface ScopeBreakdownProps {
  items: ScopeItem[]
  activeItemId: string | null
  onSelect: (item: ScopeItem) => void
}

export function ScopeBreakdown({ items, activeItemId, onSelect }: ScopeBreakdownProps) {
  const [filter, setFilter] = useState<Filter>('All')
  const sorted = [...items].sort((a, b) => STATUS_ORDER[a.status] - STATUS_ORDER[b.status])
  const visible = filter === 'All' ? sorted : sorted.filter((i) => i.status === filter)

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter scope items by status">
        {FILTERS.map((f) => {
          const n = f === 'All' ? items.length : items.filter((i) => i.status === f).length
          const selected = filter === f
          return (
            <button
              key={f}
              type="button"
              aria-pressed={selected}
              onClick={() => setFilter(f)}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm font-medium transition-colors',
                selected
                  ? 'border-secondary bg-secondary text-secondary-foreground'
                  : 'bg-card text-muted-foreground hover:bg-muted hover:text-foreground',
              )}
            >
              {f}
              <span className="font-mono text-xs tabular-nums opacity-80">{n}</span>
            </button>
          )
        })}
      </div>

      <p className="text-xs text-muted-foreground">
        Select a card to highlight its quote in the original message.
      </p>

      {visible.length === 0 ? (
        <p className="rounded-lg border border-dashed px-4 py-8 text-center text-sm text-muted-foreground">
          No {filter.toLowerCase()} items for this message.
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {visible.map((item) => (
            <li key={item.id}>
              <ScopeCard item={item} active={item.id === activeItemId} onSelect={onSelect} />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function ScopeCard({
  item,
  active,
  onSelect,
}: {
  item: ScopeItem
  active: boolean
  onSelect: (item: ScopeItem) => void
}) {
  return (
    <article
      className={cn(
        'relative flex flex-col gap-2.5 rounded-lg border bg-card p-4 transition-colors hover:border-primary/50',
        active && 'border-primary ring-2 ring-primary/20',
      )}
    >
      <div className="flex flex-wrap items-center gap-2">
        <StatusBadge status={item.status} />
        <SourceBadge item={item} />
        <span className="text-xs font-medium text-muted-foreground">{item.category}</span>
      </div>

      <h3 className="text-sm font-semibold leading-snug text-foreground">
        <button
          type="button"
          onClick={() => onSelect(item)}
          aria-pressed={active}
          className="text-left after:absolute after:inset-0 after:rounded-lg focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-ring"
        >
          {item.title}
        </button>
      </h3>

      <p className="text-sm leading-relaxed text-muted-foreground">{item.detail}</p>

      {item.quote ? (
        <span
          className={cn(
            'inline-flex max-w-full items-start gap-1.5 self-start rounded-md border px-2 py-1 font-mono text-xs leading-relaxed',
            item.quoteVerified
              ? 'border-primary/30 bg-accent text-accent-foreground'
              : 'border-dashed border-input bg-muted text-muted-foreground line-through decoration-muted-foreground/50',
          )}
        >
          <Quote className="mt-0.5 size-3 shrink-0" aria-hidden="true" />
          <span className="break-words">{item.quote}</span>
          {!item.quoteVerified && <span className="sr-only"> (quote not found in message)</span>}
        </span>
      ) : (
        <span className="self-start rounded-md border border-dashed px-2 py-1 font-mono text-xs text-muted-foreground">
          No quote — not stated by client
        </span>
      )}

      {item.downgradedByGuardrail && (
        <p className="flex items-start gap-2 rounded-md border border-warning/30 bg-warning-soft px-3 py-2 text-xs font-medium leading-relaxed text-warning">
          <ShieldAlert className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
          {item.guardrailNote}
        </p>
      )}
    </article>
  )
}
