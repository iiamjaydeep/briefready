import { NextResponse, type NextRequest } from 'next/server'
import { buildAiResponse, buildFallbackResponse } from '@/lib/analyze'
import { analyzeWithGemini, GeminiRateLimitError } from '@/lib/gemini'
import { checkRateLimit } from '@/lib/rateLimit'
import { MAX_INPUT_CHARS, type AnalyzeError, type AnalyzeResponse } from '@/lib/types'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
export const maxDuration = 60

const MAX_BODY_BYTES = 20_000

function errorResponse(error: string, status: number) {
  return NextResponse.json<AnalyzeError>({ error }, { status })
}

function clientKey(req: NextRequest): string {
  const forwarded = req.headers.get('x-forwarded-for')
  return forwarded?.split(',')[0]?.trim() || req.headers.get('x-real-ip') || 'anonymous'
}

export async function POST(req: NextRequest) {
  const contentLength = Number(req.headers.get('content-length') ?? '0')
  if (contentLength > MAX_BODY_BYTES) return errorResponse('Request is too large.', 413)

  let body: unknown
  try {
    body = await req.json()
  } catch {
    return errorResponse('Invalid JSON body.', 400)
  }

  const raw =
    typeof body === 'object' && body !== null && 'message' in body
      ? (body as { message: unknown }).message
      : undefined
  if (typeof raw !== 'string') return errorResponse('"message" must be a string.', 400)

  const message = raw.trim()
  if (!message) return errorResponse('Please paste a client message first.', 400)
  if (message.length > MAX_INPUT_CHARS) {
    return errorResponse(`Message exceeds the ${MAX_INPUT_CHARS.toLocaleString()} character limit.`, 400)
  }

  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) {
    return NextResponse.json<AnalyzeResponse>(buildFallbackResponse(message, 'missing_api_key'))
  }

  if (!checkRateLimit(clientKey(req))) {
    return NextResponse.json<AnalyzeResponse>(buildFallbackResponse(message, 'rate_limited'))
  }

  try {
    const llm = await analyzeWithGemini(apiKey, message)
    if (!llm) return NextResponse.json<AnalyzeResponse>(buildFallbackResponse(message, 'ai_failed'))
    return NextResponse.json<AnalyzeResponse>(buildAiResponse(message, llm))
  } catch (err) {
    const reason = err instanceof GeminiRateLimitError ? 'rate_limited' : 'ai_failed'
    return NextResponse.json<AnalyzeResponse>(buildFallbackResponse(message, reason))
  }
}
