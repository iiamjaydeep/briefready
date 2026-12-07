'use client'

import { Loader2, ScanSearch, ShieldAlert, Trash2 } from 'lucide-react'
import { MAX_INPUT_CHARS } from '@/lib/types'
import { cn } from '@/lib/utils'

const SAMPLES = [
  {
    label: 'Vague Portfolio',
    text: 'Hi, need a modern clean portfolio website with a small admin side ASAP. Should look professional and user-friendly.',
  },
  {
    label: 'Small Business Site',
    text: 'We need a 5-page website for our bakery with online menu, contact form, and Instagram gallery. Keep it simple and fast. Launch next month.',
  },
  {
    label: 'Messy App Request',
    text: "Want a booking site for my clinic, patients can pick time slots and get confirmation. Clean design, mobile friendly, let's finish quickly.",
  },
] as const

interface InputPanelProps {
  value: string
  onChange: (value: string) => void
  onAnalyze: (text?: string) => void
  loading: boolean
  error: string | null
}

export function InputPanel({ value, onChange, onAnalyze, loading, error }: InputPanelProps) {
  const count = value.length
  const overLimit = count > MAX_INPUT_CHARS
  const canSubmit = value.trim().length > 0 && !overLimit && !loading

  return (
    <section
      aria-labelledby="input-heading"
      className="rounded-xl border bg-card p-4 shadow-sm sm:p-6"
    >
      <div className="flex flex-col gap-1">
        <h2 id="input-heading" className="text-lg font-semibold text-foreground">
          Paste the client&apos;s project message
        </h2>
        <p className="text-sm leading-relaxed text-muted-foreground">
          WhatsApp, email, DM — paste it as-is. Or try a sample:
        </p>
      </div>

      <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Sample client messages">
        {SAMPLES.map((sample, i) => (
          <button
            key={sample.label}
            type="button"
            disabled={loading}
            onClick={() => {
              onChange(sample.text)
              onAnalyze(sample.text)
            }}
            className="inline-flex items-center gap-2 rounded-full border bg-card px-3 py-1.5 text-sm font-medium text-foreground transition-colors hover:border-primary hover:bg-accent hover:text-accent-foreground disabled:opacity-50"
          >
            <span className="font-mono text-xs text-muted-foreground">S{i + 1}</span>
            {sample.label}
          </button>
        ))}
      </div>

      <form
        className="mt-4 flex flex-col gap-3"
        onSubmit={(e) => {
          e.preventDefault()
          if (canSubmit) onAnalyze()
        }}
      >
        <label htmlFor="client-message" className="sr-only">
          Client message
        </label>
        <textarea
          id="client-message"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
              if (e.nativeEvent.isComposing || e.keyCode === 229) return
              e.preventDefault()
              if (canSubmit) onAnalyze()
            }
          }}
          rows={6}
          placeholder="e.g. Hey! Need a website for my shop, something modern, can we do it quickly?"
          aria-describedby="char-count privacy-notice"
          aria-invalid={overLimit}
          className={cn(
            'w-full resize-y rounded-lg border border-input bg-card px-3 py-2.5 text-base leading-relaxed text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring/30 md:text-sm',
            overLimit && 'border-destructive focus:border-destructive',
          )}
        />

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p id="privacy-notice" className="flex items-start gap-2 text-sm leading-relaxed text-muted-foreground">
            <ShieldAlert className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
            No accounts, no storage. Do not paste passwords, payment details, or private personal data.
          </p>
          <div className="flex shrink-0 items-center gap-3">
            <span
              id="char-count"
              aria-live="polite"
              className={cn(
                'font-mono text-xs tabular-nums',
                overLimit ? 'font-semibold text-destructive' : 'text-muted-foreground',
              )}
            >
              {count.toLocaleString()} / {MAX_INPUT_CHARS.toLocaleString()}
            </span>
            {value.length > 0 && (
              <button
                type="button"
                onClick={() => onChange('')}
                disabled={loading}
                className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-50"
              >
                <Trash2 className="size-4" aria-hidden="true" />
                Clear
              </button>
            )}
            <button
              type="submit"
              disabled={!canSubmit}
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? (
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              ) : (
                <ScanSearch className="size-4" aria-hidden="true" />
              )}
              {loading ? 'Analyzing…' : 'Analyze message'}
            </button>
          </div>
        </div>

        {overLimit && (
          <p className="text-sm font-medium text-destructive" role="alert">
            Message is {(count - MAX_INPUT_CHARS).toLocaleString()} characters over the limit.
          </p>
        )}
        {error && (
          <p className="rounded-lg border border-destructive/30 bg-destructive-soft px-3 py-2 text-sm text-destructive" role="alert">
            {error}
          </p>
        )}
      </form>
    </section>
  )
}
