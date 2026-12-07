import { AlertTriangle, ShieldCheck } from 'lucide-react'
import type { AnalyzeResponse, ItemStatus } from '@/lib/types'
import { StatusIcon } from './badges'

export function MetricsBar({ result }: { result: AnalyzeResponse }) {
  const count = (status: ItemStatus) => result.items.filter((i) => i.status === status).length
  const { stats } = result

  const metrics: { label: string; value: number; status?: ItemStatus }[] = [
    { label: 'Confirmed', value: count('Confirmed'), status: 'Confirmed' },
    { label: 'Unclear', value: count('Unclear'), status: 'Unclear' },
    { label: 'Missing', value: count('Missing'), status: 'Missing' },
    { label: 'Vague terms', value: result.vagueTerms.length },
  ]

  return (
    <section
      aria-label="Analysis summary"
      className="flex flex-col gap-3 rounded-xl border bg-card p-3 shadow-sm lg:flex-row lg:items-center lg:justify-between"
    >
      <dl className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {metrics.map((m) => (
          <div key={m.label} className="flex items-center gap-2.5 rounded-lg bg-muted px-3 py-2">
            {m.status ? (
              <StatusIcon status={m.status} />
            ) : (
              <span className="size-3 rounded-sm bg-highlight ring-1 ring-warning/40" aria-hidden="true" />
            )}
            <div className="flex flex-row-reverse items-baseline justify-end gap-1.5">
              <dt className="text-sm text-muted-foreground">{m.label}</dt>
              <dd className="font-mono text-lg font-semibold tabular-nums text-foreground">{m.value}</dd>
            </div>
          </div>
        ))}
      </dl>

      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-success/30 bg-success-soft px-3 py-1.5 text-sm font-semibold text-success">
          <ShieldCheck className="size-4" aria-hidden="true" />
          Quote Guardrail: {stats.verifiedPercentage}% Verified
          <span className="sr-only">
            {` — ${stats.verifiedQuotesCount} of ${stats.totalConfirmed} confirmed items have verbatim quotes`}
          </span>
        </span>
        {stats.downgradedCount > 0 && (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-warning/30 bg-warning-soft px-3 py-1.5 text-sm font-semibold text-warning">
            <AlertTriangle className="size-4" aria-hidden="true" />
            {stats.downgradedCount} downgraded
          </span>
        )}
      </div>
    </section>
  )
}
