import type { FinalResult, QuizResponse } from '../types/session'

function stripCodeFences(value: string) {
  return value.replace(/^```(?:json)?\s*/i, '').replace(/```$/i, '').trim()
}

function extractObjectText(value: string) {
  const trimmed = stripCodeFences(value)
  const firstBrace = trimmed.indexOf('{')
  const lastBrace = trimmed.lastIndexOf('}')

  if (firstBrace === -1 || lastBrace === -1 || lastBrace <= firstBrace) {
    return trimmed
  }

  return trimmed.slice(firstBrace, lastBrace + 1)
}

function parseJson(value: string) {
  return JSON.parse(extractObjectText(value))
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function normalizeOptions(options: unknown) {
  if (!Array.isArray(options)) {
    return []
  }

  return options
    .map((option) => {
      if (!isObject(option)) {
        return null
      }

      const id = typeof option.id === 'string' ? option.id : ''
      const label = typeof option.label === 'string' ? option.label : ''

      if (!id || !label) {
        return null
      }

      return { id, label }
    })
    .filter((option): option is { id: string; label: string } => Boolean(option))
}

export function parseQuizResponse(value: string): QuizResponse {
  const data = parseJson(value)

  if (!isObject(data) || data.type !== 'quiz') {
    throw new Error('AI did not return a quiz JSON object.')
  }

  const question = typeof data.question === 'string' ? data.question.trim() : ''
  const description = typeof data.description === 'string' ? data.description.trim() : ''
  const canFinish = typeof data.canFinish === 'boolean' ? data.canFinish : false
  const options = normalizeOptions(data.options)

  if (!question || options.length === 0) {
    throw new Error('Quiz response is missing a question or options.')
  }

  return {
    type: 'quiz',
    question,
    description: description || undefined,
    options,
    canFinish,
  }
}

export function parseFinalResult(value: string): FinalResult {
  const data = parseJson(value)

  if (!isObject(data) || data.type !== 'result') {
    throw new Error('AI did not return a result JSON object.')
  }

  const title = typeof data.title === 'string' ? data.title.trim() : ''
  const summary = typeof data.summary === 'string' ? data.summary.trim() : ''
  const sections = Array.isArray(data.sections) ? data.sections : []

  const normalizedSections = sections
    .map((section) => {
      if (!isObject(section)) {
        return null
      }

      const sectionTitle = typeof section.title === 'string' ? section.title.trim() : ''
      const content = Array.isArray(section.content)
        ? section.content.filter((item): item is string => typeof item === 'string').map((item) => item.trim()).filter(Boolean)
        : []

      if (!sectionTitle || content.length === 0) {
        return null
      }

      return {
        title: sectionTitle,
        content,
      }
    })
    .filter((section): section is { title: string; content: string[] } => Boolean(section))

  if (!title || !summary || normalizedSections.length === 0) {
    throw new Error('Result response is missing title, summary, or sections.')
  }

  return {
    type: 'result',
    title,
    summary,
    sections: normalizedSections,
  }
}

