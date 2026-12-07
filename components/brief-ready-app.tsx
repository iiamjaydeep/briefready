'use client'

import { useRef, useState } from 'react'
import { FileCheck2, ShieldCheck } from 'lucide-react'
import type { AnalyzeError, AnalyzeResponse } from '@/lib/types'
import { InputPanel } from './input-panel'
import { ResultsView } from './results-view'

function isAnalyzeResponse(data: unknown): data is AnalyzeResponse {
  return (
    typeof data === 'object' &&
    data !== null &&
    'mode' in data &&
    'items' in data &&
    Array.isArray((data as AnalyzeResponse).items)
  )
}

export function BriefReadyApp() {
  const [message, setMessage] = useState('')
  const [result, setResult] = useState<AnalyzeResponse | null>(null)
  const [runId, setRunId] = useState(0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const resultsRef = useRef<HTMLDivElement>(null)

  const analyze = async (override?: string) => {
    const text = (override ?? message).trim()
    if (!text || loading) return
    setLoading(true)
    setError(null)
    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text }),
      })
      const data: unknown = await res.json().catch(() => null)
      if (!res.ok || !isAnalyzeResponse(data)) {
        const msg = (data as AnalyzeError | null)?.error
        setError(msg ?? 'Something went wrong. Please try again.')
        return
      }
      setResult(data)
      setRunId((n) => n + 1)
      requestAnimationFrame(() =>
        resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }),
      )
    } catch {
      setError('Network error — check your connection and try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen">
      <header className="border-b bg-card">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="flex size-9 items-center justify-center rounded-lg bg-secondary text-secondary-foreground">
              <FileCheck2 className="size-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-lg font-bold tracking-tight text-foreground">BriefReady</p>
              <p className="text-sm text-muted-foreground">Never start a project on a guess.</p>
            </div>
          </div>
          <p className="hidden items-center gap-1.5 text-sm text-muted-foreground sm:flex">
            <ShieldCheck className="size-4 text-success" aria-hidden="true" />
            Every &ldquo;Confirmed&rdquo; fact is quote-verified
          </p>
        </div>
      </header>

      <main className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 sm:py-8">
        <div className="flex max-w-3xl flex-col gap-2">
          <h1 className="text-balance text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Separate what your client <span className="text-primary">said</span> from what you&apos;d be guessing.
          </h1>
          <p className="text-pretty leading-relaxed text-muted-foreground">
            BriefReady flags vague wording and missing decisions, and only marks a fact
            Confirmed when its quote appears word-for-word in the client&apos;s message.
          </p>
        </div>

        <InputPanel
          value={message}
          onChange={setMessage}
          onAnalyze={analyze}
          loading={loading}
          error={error}
        />

        <div ref={resultsRef} className="scroll-mt-4" aria-live="polite" aria-busy={loading}>
          {result ? (
            <ResultsView key={runId} result={result} />
          ) : (
            <div className="rounded-xl border border-dashed bg-card/60 px-6 py-12 text-center">
              <p className="font-medium text-foreground">Your split-screen review appears here.</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Paste a message or click a sample above to see it in action.
              </p>
            </div>
          )}
        </div>
      </main>

      <footer className="border-t">
        <p className="mx-auto max-w-7xl px-4 py-6 text-xs leading-relaxed text-muted-foreground sm:px-6">
          BriefReady is stateless: messages are analysed per request and never stored. Output is a draft —
          always confirm scope with your client.
        </p>
      </footer>
    </div>
  )
}
