const QUOTE_CHARS: Record<string, string> = {
  '\u2018': "'",
  '\u2019': "'",
  '\u201C': '"',
  '\u201D': '"',
  '\u2013': '-',
  '\u2014': '-',
}

function normalizeChar(char: string): string {
  return (QUOTE_CHARS[char] ?? char).toLowerCase()
}

interface NormalizedText {
  text: string
  /** indexMap[i] = index in the original string of normalized char i */
  indexMap: number[]
}

/** Lowercases, unifies smart quotes/dashes and collapses whitespace runs, tracking original offsets. */
export function normalizeWithMap(input: string): NormalizedText {
  let text = ''
  const indexMap: number[] = []
  let pendingSpace = false

  for (let i = 0; i < input.length; i++) {
    const char = input[i]
    if (/\s/.test(char)) {
      pendingSpace = text.length > 0
      continue
    }
    if (pendingSpace) {
      text += ' '
      indexMap.push(i - 1)
      pendingSpace = false
    }
    text += normalizeChar(char)
    indexMap.push(i)
  }

  return { text, indexMap }
}

export function normalizeText(input: string): string {
  return normalizeWithMap(input).text
}

/** Strips wrapping quote marks and trailing ellipses an LLM may add around a quote. */
export function cleanQuote(quote: string): string {
  return quote
    .trim()
    .replace(/^["'\u201C\u201D\u2018\u2019`]+|["'\u201C\u201D\u2018\u2019`]+$/g, '')
    .replace(/^(\.\.\.|\u2026)|(\.\.\.|\u2026)$/g, '')
    .trim()
}

/** Finds a quote inside the original text (case/whitespace-insensitive) and returns original offsets. */
export function findQuoteRange(
  original: string,
  quote: string,
): { start: number; end: number } | null {
  const cleaned = cleanQuote(quote)
  if (!cleaned) return null
  const needle = normalizeText(cleaned)
  if (!needle) return null
  const haystack = normalizeWithMap(original)
  const pos = haystack.text.indexOf(needle)
  if (pos === -1) return null
  const start = haystack.indexMap[pos]
  const end = haystack.indexMap[pos + needle.length - 1] + 1
  return { start, end }
}
