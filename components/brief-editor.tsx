'use client'

import { useState } from 'react'
import { Check, ClipboardCopy, Info, Pencil, Plus, Trash2 } from 'lucide-react'
import { useCopyFeedback } from '@/lib/clipboard'
import { BRIEF_FIELDS, BRIEF_FIELD_LABELS, TO_BE_CONFIRMED, type BriefDraft } from '@/lib/types'
import { cn } from '@/lib/utils'

interface Deliverable {
  id: string
  text: string
  done: boolean
}

let deliverableSeq = 0
const newId = () => `d-${Date.now()}-${deliverableSeq++}`

interface BriefEditorProps {
  initialBrief: BriefDraft
  initialDeliverables: string[]
}

export function BriefEditor({ initialBrief, initialDeliverables }: BriefEditorProps) {
  const [brief, setBrief] = useState<BriefDraft>(initialBrief)
  const [deliverables, setDeliverables] = useState<Deliverable[]>(() =>
    initialDeliverables.map((text) => ({ id: newId(), text, done: false })),
  )
  const [draft, setDraft] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const { copied, copy } = useCopyFeedback()

  const addDeliverable = () => {
    const text = draft.trim()
    if (!text) return
    setDeliverables((d) => [...d, { id: newId(), text, done: false }])
    setDraft('')
  }

  const updateDeliverable = (id: string, patch: Partial<Deliverable>) =>
    setDeliverables((d) => d.map((x) => (x.id === id ? { ...x, ...patch } : x)))

  const buildBriefText = () => {
    const lines = ['PROJECT BRIEF (DRAFT)', '']
    for (const field of BRIEF_FIELDS) {
      lines.push(`${BRIEF_FIELD_LABELS[field]}: ${brief[field].trim() || TO_BE_CONFIRMED}`)
    }
    lines.push('', 'Deliverables:')
    if (deliverables.length === 0) lines.push('- To be confirmed')
    for (const d of deliverables) lines.push(`- [${d.done ? 'x' : ' '}] ${d.text}`)
    lines.push('', 'Draft — all items need client confirmation before work starts.')
    return lines.join('\n')
  }

  const isCopied = copied?.key === 'brief'

  return (
    <div className="flex flex-col gap-5">
      <p className="flex items-start gap-2 rounded-lg border border-primary/20 bg-accent px-3 py-2.5 text-sm leading-relaxed text-accent-foreground">
        <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
        Draft only. Fields are pre-filled solely from quote-verified Confirmed facts; everything
        else reads &ldquo;{TO_BE_CONFIRMED}&rdquo;. Review and confirm with your client before starting.
      </p>

      <div className="grid gap-4 sm:grid-cols-2">
        {BRIEF_FIELDS.map((field) => {
          const value = brief[field]
          const pending = value.trim() === TO_BE_CONFIRMED
          return (
            <div key={field} className={cn('flex flex-col gap-1.5', field === 'goal' && 'sm:col-span-2')}>
              <label htmlFor={`brief-${field}`} className="flex items-center gap-2 text-sm font-medium text-foreground">
                {BRIEF_FIELD_LABELS[field]}
                {pending && (
                  <span className="rounded-full bg-warning-soft px-2 py-0.5 text-[11px] font-semibold text-warning">
                    Needs confirmation
                  </span>
                )}
              </label>
              <input
                id={`brief-${field}`}
                type="text"
                value={value}
                onChange={(e) => setBrief((b) => ({ ...b, [field]: e.target.value }))}
                className={cn(
                  'w-full rounded-lg border border-input bg-card px-3 py-2 text-base text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring/30 md:text-sm',
                  pending && 'italic text-muted-foreground',
                )}
              />
            </div>
          )
        })}
      </div>

      <fieldset className="flex flex-col gap-3">
        <legend className="mb-2 text-sm font-semibold text-foreground">Deliverables checklist</legend>
        {deliverables.length === 0 && (
          <p className="text-sm text-muted-foreground">No deliverables yet — add the first one below.</p>
        )}
        <ul className="flex flex-col gap-2">
          {deliverables.map((d) => (
            <li key={d.id} className="flex items-center gap-2 rounded-lg border bg-card px-3 py-2">
              <input
                type="checkbox"
                id={`chk-${d.id}`}
                checked={d.done}
                onChange={(e) => updateDeliverable(d.id, { done: e.target.checked })}
                className="size-4 shrink-0 accent-primary"
                aria-label={`Mark "${d.text}" as done`}
              />
              {editingId === d.id ? (
                <input
                  type="text"
                  autoFocus
                  value={d.text}
                  aria-label="Edit deliverable"
                  onChange={(e) => updateDeliverable(d.id, { text: e.target.value })}
                  onBlur={() => {
                    if (!d.text.trim()) setDeliverables((all) => all.filter((x) => x.id !== d.id))
                    setEditingId(null)
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !(e.nativeEvent.isComposing || e.keyCode === 229)) {
                      e.preventDefault()
                      e.currentTarget.blur()
                    }
                    if (e.key === 'Escape') e.currentTarget.blur()
                  }}
                  className="min-w-0 flex-1 rounded border border-input px-2 py-1 text-base focus:border-primary focus:outline-none md:text-sm"
                />
              ) : (
                <label
                  htmlFor={`chk-${d.id}`}
                  className={cn(
                    'min-w-0 flex-1 cursor-pointer break-words text-sm text-foreground',
                    d.done && 'text-muted-foreground line-through',
                  )}
                >
                  {d.text}
                </label>
              )}
              <button
                type="button"
                onClick={() => setEditingId(editingId === d.id ? null : d.id)}
                className="rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
                aria-label={`Edit "${d.text}"`}
              >
                <Pencil className="size-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setDeliverables((all) => all.filter((x) => x.id !== d.id))}
                className="rounded-md p-1.5 text-muted-foreground hover:bg-destructive-soft hover:text-destructive"
                aria-label={`Delete "${d.text}"`}
              >
                <Trash2 className="size-4" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault()
            addDeliverable()
          }}
        >
          <label htmlFor="new-deliverable" className="sr-only">
            New deliverable
          </label>
          <input
            id="new-deliverable"
            type="text"
            value={draft}
            maxLength={160}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && (e.nativeEvent.isComposing || e.keyCode === 229)) e.preventDefault()
            }}
            placeholder="Add a deliverable, e.g. About page"
            className="min-w-0 flex-1 rounded-lg border border-input bg-card px-3 py-2 text-base focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring/30 md:text-sm"
          />
          <button
            type="submit"
            disabled={!draft.trim()}
            className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-medium text-foreground hover:bg-muted disabled:opacity-50"
          >
            <Plus className="size-4" aria-hidden="true" />
            Add
          </button>
        </form>
      </fieldset>

      <div className="flex items-center justify-end gap-3 border-t pt-4">
        <span aria-live="polite" className="text-sm text-muted-foreground">
          {copied?.key === 'brief' && !copied.ok ? 'Copy failed — select and copy manually.' : ''}
        </span>
        <button
          type="button"
          onClick={() => copy('brief', buildBriefText())}
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-sm hover:bg-primary/90"
        >
          {isCopied && copied.ok ? (
            <Check className="size-4" aria-hidden="true" />
          ) : (
            <ClipboardCopy className="size-4" aria-hidden="true" />
          )}
          {isCopied && copied.ok ? 'Brief copied' : 'Copy Brief'}
        </button>
      </div>
    </div>
  )
}
