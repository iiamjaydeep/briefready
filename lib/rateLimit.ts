const WINDOW_MS = 60_000
const MAX_REQUESTS = 8
const MAX_TRACKED_KEYS = 5_000

const hits = new Map<string, number[]>()

/** Simple in-memory sliding-window limiter (per server instance). Returns true when allowed. */
export function checkRateLimit(key: string, now: number = Date.now()): boolean {
  const recent = (hits.get(key) ?? []).filter((t) => now - t < WINDOW_MS)
  if (recent.length >= MAX_REQUESTS) {
    hits.set(key, recent)
    return false
  }
  recent.push(now)
  hits.set(key, recent)

  if (hits.size > MAX_TRACKED_KEYS) {
    for (const [k, times] of hits) {
      if (times.every((t) => now - t >= WINDOW_MS)) hits.delete(k)
    }
  }
  return true
}
