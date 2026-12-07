'use client'

import { useState } from 'react'
import { Check, Mail, MessageCircle } from 'lucide-react'
import { useCopyFeedback } from '@/lib/clipboard'
import type { ClientQuestion } from '@/lib/types'
import { PriorityBadge } from './badges'

interface EditableQuestion extends ClientQuestion {
  selected: boolean
}

export function ClientQuestions({ initialQuestions }: { initialQuestions: ClientQuestion[] }) {
  const [questions, setQuestions] = useState<EditableQuestion[]>(() =>
    initialQuestions.map((q) => ({ ...q, selected: q.priority !== 'Low' })),
  )
  const { copied, copy } = useCopyFeedback()

  const selected = questions.filter((q) => q.selected && q.question.trim())
  const update = (id: string, patch: Partial<EditableQuestion>) =>
    setQuestions((qs) => qs.map((q) => (q.id === id ? { ...q, ...patch } : q)))

  const whatsappText = () =>
    [
      'Hi! Before I start, could you help me with a few quick questions so I can give you an accurate quote and timeline?',
      '',
      ...selected.map((q, i) => `*${i + 1}.* ${q.question.trim()}`),
      '',
      'Thanks!',
    ].join('\n')

  const emailText = () =>
    [
      'Subject: A few questions before we start your project',
      '',
      'Hi,',
      '',
      'Thanks for reaching out. To scope your project accurately and avoid surprises later, could you please answer the following:',
      '',
      ...selected.map((q, i) => `${i + 1}. ${q.question.trim()}`),
      '',
      'Once I have these answers, I will send over a confirmed brief, timeline and quote.',
      '',
      'Best regards,',
    ].join('\n')

  const allSelected = questions.length > 0 && questions.every((q) => q.selected)

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-muted-foreground">
          <span className="font-semibold text-foreground">{selected.length}</span> of {questions.length} selected.
          Edit any question before copying.
        </p>
        <button
          type="button"
          onClick={() => setQuestions((qs) => qs.map((q) => ({ ...q, selected: !allSelected })))}
          className="rounded-md px-2 py-1 text-sm font-medium text-primary hover:bg-accent"
        >
          {allSelected ? 'Deselect all' : 'Select all'}
        </button>
      </div>

      <ul className="flex flex-col gap-3">
        {questions.map((q, i) => (
          <li key={q.id} className="flex gap-3 rounded-lg border bg-card p-3">
            <input
              type="checkbox"
              checked={q.selected}
              onChange={(e) => update(q.id, { selected: e.target.checked })}
              className="mt-2 size-4 shrink-0 accent-primary"
              aria-label={`Include question ${i + 1}`}
            />
            <div className="flex min-w-0 flex-1 flex-col gap-1.5">
              <div className="flex items-start gap-2">
                <label htmlFor={`q-${q.id}`} className="sr-only">
                  Question {i + 1}
                </label>
                <textarea
                  id={`q-${q.id}`}
                  value={q.question}
                  rows={2}
                  onChange={(e) => update(q.id, { question: e.target.value })}
                  className="min-w-0 flex-1 resize-y rounded-md border border-transparent bg-transparent px-2 py-1 text-base leading-relaxed text-foreground hover:border-input focus:border-primary focus:outline-none md:text-sm"
                />
                <PriorityBadge priority={q.priority} />
              </div>
              <p className="px-2 text-xs leading-relaxed text-muted-foreground">Why: {q.reason}</p>
            </div>
          </li>
        ))}
      </ul>

      <div className="flex flex-col gap-2 border-t pt-4 sm:flex-row sm:items-center sm:justify-end">
        <span aria-live="polite" className="text-sm text-muted-foreground sm:mr-auto">
          {copied && !copied.ok ? 'Copy failed — select and copy manually.' : ''}
          {selected.length === 0 ? 'Select at least one question to copy.' : ''}
        </span>
        <button
          type="button"
          disabled={selected.length === 0}
          onClick={() => copy('whatsapp', whatsappText())}
          className="inline-flex items-center justify-center gap-2 rounded-lg border bg-card px-4 py-2 text-sm font-semibold text-foreground hover:bg-muted disabled:opacity-50"
        >
          {copied?.key === 'whatsapp' && copied.ok ? (
            <Check className="size-4 text-success" aria-hidden="true" />
          ) : (
            <MessageCircle className="size-4" aria-hidden="true" />
          )}
          {copied?.key === 'whatsapp' && copied.ok ? 'Copied for WhatsApp' : 'Copy for WhatsApp'}
        </button>
        <button
          type="button"
          disabled={selected.length === 0}
          onClick={() => copy('email', emailText())}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-sm hover:bg-primary/90 disabled:opacity-50"
        >
          {copied?.key === 'email' && copied.ok ? (
            <Check className="size-4" aria-hidden="true" />
          ) : (
            <Mail className="size-4" aria-hidden="true" />
          )}
          {copied?.key === 'email' && copied.ok ? 'Copied for Email' : 'Copy for Email'}
        </button>
      </div>
    </div>
  )
}
