'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

export async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch {
    // fall through to the legacy path (e.g. clipboard blocked inside an iframe)
  }
  try {
    const textarea = document.createElement('textarea')
    textarea.value = text
    textarea.setAttribute('readonly', '')
    textarea.style.position = 'fixed'
    textarea.style.opacity = '0'
    document.body.appendChild(textarea)
    textarea.select()
    const ok = document.execCommand('copy')
    document.body.removeChild(textarea)
    return ok
  } catch {
    return false
  }
}

/** Tracks which copy action last succeeded/failed so buttons can show feedback. */
export function useCopyFeedback() {
  const [state, setState] = useState<{ key: string; ok: boolean } | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current)
  }, [])

  const copy = useCallback(async (key: string, text: string) => {
    const ok = await copyText(text)
    setState({ key, ok })
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(() => setState(null), 2000)
  }, [])

  return { copied: state, copy }
}
