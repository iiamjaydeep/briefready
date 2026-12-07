import { BadgeCheck, CircleCheck, CircleDashed, CircleHelp, Cpu, Sparkles } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { ItemStatus, Priority, ScopeItem } from '@/lib/types'

const STATUS_STYLES: Record<ItemStatus, { className: string; Icon: typeof CircleCheck }> = {
  Confirmed: { className: 'bg-success-soft text-success border-success/30', Icon: CircleCheck },
  Unclear: { className: 'bg-warning-soft text-warning border-warning/30', Icon: CircleHelp },
  Missing: { className: 'bg-destructive-soft text-destructive border-destructive/30', Icon: CircleDashed },
}

export function StatusBadge({ status }: { status: ItemStatus }) {
  const { className, Icon } = STATUS_STYLES[status]
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-semibold',
        className,
      )}
    >
      <Icon className="size-3.5" aria-hidden="true" />
      {status}
    </span>
  )
}

export function StatusIcon({ status, className }: { status: ItemStatus; className?: string }) {
  const { Icon } = STATUS_STYLES[status]
  const color =
    status === 'Confirmed' ? 'text-success' : status === 'Unclear' ? 'text-warning' : 'text-destructive'
  return <Icon className={cn('size-4', color, className)} aria-hidden="true" />
}

export function SourceBadge({ item }: { item: ScopeItem }) {
  if (item.source === 'rule') {
    return (
      <span className="inline-flex items-center gap-1 rounded-md bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
        <Cpu className="size-3.5" aria-hidden="true" />
        Rule-based
      </span>
    )
  }
  if (item.quoteVerified) {
    return (
      <span className="inline-flex items-center gap-1 rounded-md bg-accent px-2 py-0.5 text-xs font-medium text-accent-foreground">
        <BadgeCheck className="size-3.5" aria-hidden="true" />
        AI + Quote Verified
      </span>
    )
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-md bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
      <Sparkles className="size-3.5" aria-hidden="true" />
      AI extracted
    </span>
  )
}

const PRIORITY_STYLES: Record<Priority, string> = {
  High: 'bg-destructive-soft text-destructive border-destructive/30',
  Medium: 'bg-warning-soft text-warning border-warning/30',
  Low: 'bg-muted text-muted-foreground border-border',
}

export function PriorityBadge({ priority }: { priority: Priority }) {
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center rounded-full border px-2 py-0.5 text-xs font-semibold',
        PRIORITY_STYLES[priority],
      )}
    >
      {priority}
      <span className="sr-only"> priority</span>
    </span>
  )
}
