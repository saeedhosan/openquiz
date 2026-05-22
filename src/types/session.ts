export type Provider =
  | 'gateway'
  | 'openrouter'
  | 'browser-core'
  | 'webllm'
  | 'transformers'
  | 'local-compatible'

export type QuizOption = {
  id: string
  label: string
}

export type QuizResponse = {
  type: 'quiz'
  question: string
  description?: string
  options: QuizOption[]
  canFinish: boolean
}

export type ResultSection = {
  title: string
  content: string[]
}

export type FinalResult = {
  type: 'result'
  title: string
  summary: string
  sections: ResultSection[]
}

export type SelectedOption = {
  question: string
  optionId: string
  optionLabel: string
}

export type QuizHistoryItem = QuizResponse & {
  selectedOptionId?: string
  selectedOptionLabel?: string
}

export type SessionState = {
  originalPrompt: string
  quizHistory: QuizHistoryItem[]
  selections: SelectedOption[]
  currentQuiz: QuizHistoryItem | null
  finalResult: FinalResult | null
  sessionSummary: string
}

export type AiPhase = 'idle' | 'quiz' | 'final'

export type ProviderMeta = {
  id: Provider
  label: string
  description: string
  requiresApiKey: boolean
  requiresBaseUrl: boolean
  defaultModel?: string
  sampleModels: string[]
}
