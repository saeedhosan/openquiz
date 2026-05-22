import {
  createGateway,
  generateText,
  gateway as defaultGateway,
} from 'ai'
import { createOpenRouter } from '@openrouter/ai-sdk-provider'
import { createOpenAICompatible } from '@ai-sdk/openai-compatible'
import { parseFinalResult, parseQuizResponse } from './parser'
import { buildFinalPrompt, buildQuizPrompt, SYSTEM_PROMPT } from './prompts'
import { getProviderMeta } from './providers'
import { buildSessionSummary } from './summary'
import type {
  FinalResult,
  Provider,
  QuizHistoryItem,
  QuizResponse,
  SelectedOption,
} from '../types/session'

type AiRequest = {
  provider: Provider
  apiKey: string
  baseUrl: string
  model: string
  originalPrompt: string
  history: QuizHistoryItem[]
  selections: SelectedOption[]
  sessionSummary: string
}

function normalizeModel(provider: Provider, model: string) {
  const fallback = getProviderMeta(provider).defaultModel ?? ''
  return model.trim() || fallback
}

async function resolveLanguageModel({
  provider,
  apiKey,
  baseUrl,
  model,
}: {
  provider: Provider
  apiKey: string
  baseUrl: string
  model: string
}): Promise<unknown> {
  const resolvedModel = normalizeModel(provider, model)

  switch (provider) {
    case 'gateway': {
      const gatewayProvider = apiKey.trim()
        ? createGateway({ apiKey: apiKey.trim() })
        : defaultGateway

      return gatewayProvider.languageModel(resolvedModel)
    }
    case 'openrouter': {
      const openrouter = createOpenRouter({ apiKey: apiKey.trim() })
      return openrouter.chat(resolvedModel)
    }
    case 'browser-core':
      return (await import('@browser-ai/core')).builtInAI()
    case 'webllm':
      return (await import('@browser-ai/web-llm')).webLLM(resolvedModel)
    case 'transformers':
      return (await import('@browser-ai/transformers-js')).transformersJS(resolvedModel)
    case 'local-compatible': {
      const localProvider = createOpenAICompatible({
        name: 'local-compatible',
        baseURL: baseUrl.trim() || 'http://localhost:1234/v1',
        apiKey: apiKey.trim() || undefined,
      })
      return localProvider.languageModel(resolvedModel)
    }
    default:
      return gatewayProviderFallback(resolvedModel)
  }
}

function gatewayProviderFallback(model: string) {
  return defaultGateway.languageModel(model)
}

async function runTextGeneration(request: AiRequest, prompt: string) {
  const model = (await resolveLanguageModel(request)) as never

  const result = await generateText({
    model,
    system: SYSTEM_PROMPT,
    prompt,
    temperature: 0.6,
    maxOutputTokens: 1200,
  })

  if (!result.text.trim()) {
    throw new Error('The AI response was empty.')
  }

  return result.text
}

export function getDefaultModel(provider: Provider) {
  return getProviderMeta(provider).defaultModel ?? ''
}

export async function requestNextQuiz({
  provider,
  apiKey,
  baseUrl,
  model,
  originalPrompt,
  history,
  selections,
  sessionSummary,
}: AiRequest): Promise<QuizResponse> {
  const content = await runTextGeneration(
    {
      provider,
      apiKey,
      baseUrl,
      model,
      originalPrompt,
      history,
      selections,
      sessionSummary,
    },
    buildQuizPrompt({
      originalPrompt,
      history,
      selections,
      sessionSummary,
    }),
  )

  return parseQuizResponse(content)
}

export async function requestFinalResult({
  provider,
  apiKey,
  baseUrl,
  model,
  originalPrompt,
  history,
  selections,
  sessionSummary,
}: AiRequest): Promise<FinalResult> {
  const content = await runTextGeneration(
    {
      provider,
      apiKey,
      baseUrl,
      model,
      originalPrompt,
      history,
      selections,
      sessionSummary,
    },
    buildFinalPrompt({
      originalPrompt,
      history,
      selections,
      sessionSummary,
    }),
  )

  return parseFinalResult(content)
}

export function createSessionSummary({
  originalPrompt,
  history,
  selections,
}: {
  originalPrompt: string
  history: QuizHistoryItem[]
  selections: SelectedOption[]
}) {
  return buildSessionSummary({
    originalPrompt,
    history,
    selections,
  })
}
