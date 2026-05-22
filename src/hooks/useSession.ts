import { useEffect, useRef, useState } from 'react'
import {
  createSessionSummary,
  getDefaultModel,
  requestFinalResult,
  requestNextQuiz,
} from '../lib/ai'
import { getProviderMeta } from '../lib/providers'
import { buildMarkdown } from '../lib/summary'
import type {
  AiPhase,
  FinalResult,
  Provider,
  ProviderMeta,
  QuizHistoryItem,
  QuizResponse,
  SelectedOption,
  SessionState,
} from '../types/session'

const STORAGE_KEYS = {
  provider: 'openquiz.provider',
  model: 'openquiz.model',
  baseUrl: 'openquiz.baseUrl',
  gatewayApiKey: 'openquiz.apiKey.gateway',
  openrouterApiKey: 'openquiz.apiKey.openrouter',
  localApiKey: 'openquiz.apiKey.local',
}

const ENV_DEFAULTS = {
  openrouterApiKey: import.meta.env.VITE_OPENROUTER_API_KEY as string | undefined,
  gatewayApiKey: import.meta.env.VITE_AI_GATEWAY_API_KEY as string | undefined,
  localBaseUrl: import.meta.env.VITE_LOCAL_AI_BASE_URL as string | undefined,
}

function readStoredValue(key: string) {
  try {
    return localStorage.getItem(key) ?? ''
  } catch {
    return ''
  }
}

function writeStoredValue(key: string, value: string) {
  try {
    localStorage.setItem(key, value)
  } catch {
    // Ignore storage failures in private browsing or locked-down environments.
  }
}

function toHistoryItem(quiz: QuizResponse, selectedOption?: SelectedOption): QuizHistoryItem {
  return {
    ...quiz,
    selectedOptionId: selectedOption?.optionId,
    selectedOptionLabel: selectedOption?.optionLabel,
  }
}

function buildSelections(history: QuizHistoryItem[], currentQuiz: QuizHistoryItem | null) {
  const selections: SelectedOption[] = history
    .filter((turn) => turn.selectedOptionId && turn.selectedOptionLabel)
    .map((turn) => ({
      question: turn.question,
      optionId: turn.selectedOptionId as string,
      optionLabel: turn.selectedOptionLabel as string,
    }))

  if (currentQuiz?.selectedOptionId && currentQuiz.selectedOptionLabel) {
    selections.push({
      question: currentQuiz.question,
      optionId: currentQuiz.selectedOptionId,
      optionLabel: currentQuiz.selectedOptionLabel,
    })
  }

  return selections
}

function createEmptyState(): SessionState {
  return {
    originalPrompt: '',
    quizHistory: [],
    selections: [],
    currentQuiz: null,
    finalResult: null,
    sessionSummary: '',
  }
}

function isRequestReady(meta: ProviderMeta, apiKey: string, baseUrl: string) {
  if (meta.requiresApiKey && !apiKey.trim()) {
    return false
  }

  if (meta.requiresBaseUrl && !baseUrl.trim()) {
    return false
  }

  return true
}

export function useSession() {
  const [state, setState] = useState<SessionState>(createEmptyState)
  const requestVersion = useRef(0)
  const [provider, setProviderState] = useState<Provider>(() => {
    const stored = readStoredValue(STORAGE_KEYS.provider)
    return (stored as Provider) || 'gateway'
  })
  const [model, setModelState] = useState(() => {
    const stored = readStoredValue(STORAGE_KEYS.model)
    return stored || getDefaultModel('gateway')
  })
  const [baseUrl, setBaseUrlState] = useState(() => {
    return readStoredValue(STORAGE_KEYS.baseUrl) || ENV_DEFAULTS.localBaseUrl || 'http://localhost:1234/v1'
  })
  const [gatewayApiKey, setGatewayApiKeyState] = useState(() => {
    return readStoredValue(STORAGE_KEYS.gatewayApiKey) || ENV_DEFAULTS.gatewayApiKey || ''
  })
  const [openrouterApiKey, setOpenrouterApiKey] = useState(() => {
    return readStoredValue(STORAGE_KEYS.openrouterApiKey) || ENV_DEFAULTS.openrouterApiKey || ''
  })
  const [localApiKey, setLocalApiKeyState] = useState(() => {
    return readStoredValue(STORAGE_KEYS.localApiKey)
  })
  const [loading, setLoading] = useState(false)
  const [phase, setPhase] = useState<AiPhase>('idle')
  const [error, setError] = useState<string | null>(null)
  const [lastAction, setLastAction] = useState<'quiz' | 'final' | null>(null)

  const apiKey =
    provider === 'gateway'
      ? gatewayApiKey
      : provider === 'openrouter'
        ? openrouterApiKey
        : localApiKey

  useEffect(() => {
    writeStoredValue(STORAGE_KEYS.provider, provider)
  }, [provider])

  useEffect(() => {
    writeStoredValue(STORAGE_KEYS.model, model)
  }, [model])

  useEffect(() => {
    writeStoredValue(STORAGE_KEYS.baseUrl, baseUrl)
  }, [baseUrl])

  useEffect(() => {
    writeStoredValue(STORAGE_KEYS.gatewayApiKey, gatewayApiKey)
  }, [gatewayApiKey])

  useEffect(() => {
    writeStoredValue(STORAGE_KEYS.openrouterApiKey, openrouterApiKey)
  }, [openrouterApiKey])

  useEffect(() => {
    writeStoredValue(STORAGE_KEYS.localApiKey, localApiKey)
  }, [localApiKey])

  function setProvider(providerValue: Provider) {
    setProviderState(providerValue)
    setModelState(getDefaultModel(providerValue))
  }

  function setApiKey(value: string) {
    if (provider === 'gateway') {
      setGatewayApiKeyState(value)
      return
    }

    if (provider === 'openrouter') {
      setOpenrouterApiKey(value)
      return
    }

    setLocalApiKeyState(value)
  }

  function setBaseUrl(value: string) {
    setBaseUrlState(value)
  }

  async function generateInitialQuiz(prompt: string) {
    const trimmedPrompt = prompt.trim()
    const providerMeta = getProviderMeta(provider)

    if (!trimmedPrompt) {
      setError('Enter a prompt first.')
      return
    }

    if (!isRequestReady(providerMeta, apiKey, baseUrl)) {
      setError(
        providerMeta.requiresBaseUrl
          ? 'Add a base URL for the selected provider.'
          : 'Add an API key for the selected provider.',
      )
      return
    }

    const requestId = ++requestVersion.current

    setLoading(true)
    setPhase('quiz')
    setError(null)
    setLastAction('quiz')

    try {
      const nextQuiz = await requestNextQuiz({
        provider,
        apiKey,
        baseUrl,
        model,
        originalPrompt: trimmedPrompt,
        history: [],
        selections: [],
        sessionSummary: `User prompt: ${trimmedPrompt}`,
      })

      if (requestId !== requestVersion.current) {
        return
      }

      setState({
        originalPrompt: trimmedPrompt,
        quizHistory: [],
        selections: [],
        currentQuiz: nextQuiz,
        finalResult: null,
        sessionSummary: createSessionSummary({
          originalPrompt: trimmedPrompt,
          history: [],
          selections: [],
        }),
      })
    } catch (requestError) {
      if (requestId !== requestVersion.current) {
        return
      }

      setError(requestError instanceof Error ? requestError.message : 'Failed to generate quiz.')
    } finally {
      if (requestId === requestVersion.current) {
        setLoading(false)
        setPhase('idle')
      }
    }
  }

  async function generateNextQuiz() {
    if (!state.currentQuiz?.selectedOptionId || !state.currentQuiz.selectedOptionLabel || loading) {
      return
    }

    const selectedOption: SelectedOption = {
      question: state.currentQuiz.question,
      optionId: state.currentQuiz.selectedOptionId,
      optionLabel: state.currentQuiz.selectedOptionLabel,
    }

    const updatedCurrent = toHistoryItem(state.currentQuiz, selectedOption)
    const history = [...state.quizHistory, updatedCurrent]
    const selections = buildSelections(history, null)
    const sessionSummary = createSessionSummary({
      originalPrompt: state.originalPrompt,
      history,
      selections,
    })

    const requestId = ++requestVersion.current

    setLoading(true)
    setPhase('quiz')
    setError(null)
    setLastAction('quiz')

    try {
      const nextQuiz = await requestNextQuiz({
        provider,
        apiKey,
        baseUrl,
        model,
        originalPrompt: state.originalPrompt,
        history,
        selections,
        sessionSummary,
      })

      if (requestId !== requestVersion.current) {
        return
      }

      setState({
        originalPrompt: state.originalPrompt,
        quizHistory: history,
        selections,
        currentQuiz: nextQuiz,
        finalResult: null,
        sessionSummary,
      })
    } catch (requestError) {
      if (requestId !== requestVersion.current) {
        return
      }

      setState((current) => ({
        ...current,
        currentQuiz: updatedCurrent,
        quizHistory: current.quizHistory,
      }))
      setError(requestError instanceof Error ? requestError.message : 'Failed to generate the next question.')
    } finally {
      if (requestId === requestVersion.current) {
        setLoading(false)
        setPhase('idle')
      }
    }
  }

  async function chooseOption(optionId: string) {
    if (!state.currentQuiz || loading) {
      return
    }

    const option = state.currentQuiz.options.find((entry) => entry.id === optionId)
    if (!option) {
      return
    }

    const selectedCurrent: QuizHistoryItem = {
      ...state.currentQuiz,
      selectedOptionId: option.id,
      selectedOptionLabel: option.label,
    }

    setState((current) => ({
      ...current,
      currentQuiz: selectedCurrent,
    }))

    const selections = buildSelections(
      state.quizHistory,
      {
        ...selectedCurrent,
        selectedOptionId: option.id,
        selectedOptionLabel: option.label,
      },
    )
    const sessionSummary = createSessionSummary({
      originalPrompt: state.originalPrompt,
      history: state.quizHistory,
      selections,
    })

    const requestId = ++requestVersion.current

    setLoading(true)
    setPhase('quiz')
    setError(null)
    setLastAction('quiz')

    try {
      const nextQuiz = await requestNextQuiz({
        provider,
        apiKey,
        model,
        baseUrl,
        originalPrompt: state.originalPrompt,
        history: state.quizHistory,
        selections,
        sessionSummary,
      })

      if (requestId !== requestVersion.current) {
        return
      }

      const completedTurn = toHistoryItem(selectedCurrent, {
        question: selectedCurrent.question,
        optionId: option.id,
        optionLabel: option.label,
      })

      const quizHistory = [...state.quizHistory, completedTurn]

      setState({
        originalPrompt: state.originalPrompt,
        quizHistory,
        selections,
        currentQuiz: nextQuiz,
        finalResult: null,
        sessionSummary,
      })
    } catch (requestError) {
      if (requestId !== requestVersion.current) {
        return
      }

      setState((current) => ({
        ...current,
        currentQuiz: selectedCurrent,
      }))
      setError(requestError instanceof Error ? requestError.message : 'Failed to generate the next question.')
    } finally {
      if (requestId === requestVersion.current) {
        setLoading(false)
        setPhase('idle')
      }
    }
  }

  async function finishSession() {
    if (!state.originalPrompt.trim() || loading) {
      return
    }

    const activeTurns = [...state.quizHistory]
    let activeSelections = [...state.selections]

    if (state.currentQuiz?.selectedOptionId && state.currentQuiz.selectedOptionLabel) {
      const completedTurn = toHistoryItem(state.currentQuiz, {
        question: state.currentQuiz.question,
        optionId: state.currentQuiz.selectedOptionId,
        optionLabel: state.currentQuiz.selectedOptionLabel,
      })

      activeTurns.push(completedTurn)
      activeSelections = buildSelections(activeTurns, null)
    }

    const sessionSummary = createSessionSummary({
      originalPrompt: state.originalPrompt,
      history: activeTurns,
      selections: activeSelections,
    })

    const requestId = ++requestVersion.current

    setLoading(true)
    setPhase('final')
    setError(null)
    setLastAction('final')

    try {
      const finalResult = await requestFinalResult({
        provider,
        apiKey,
        baseUrl,
        model,
        originalPrompt: state.originalPrompt,
        history: activeTurns,
        selections: activeSelections,
        sessionSummary,
      })

      if (requestId !== requestVersion.current) {
        return
      }

      setState((current) => ({
        ...current,
        quizHistory: activeTurns,
        selections: activeSelections,
        finalResult,
        sessionSummary,
      }))
    } catch (requestError) {
      if (requestId !== requestVersion.current) {
        return
      }

      setError(requestError instanceof Error ? requestError.message : 'Failed to generate the final result.')
    } finally {
      if (requestId === requestVersion.current) {
        setLoading(false)
        setPhase('idle')
      }
    }
  }

  async function retry() {
    if (lastAction === 'quiz' && state.currentQuiz?.selectedOptionId) {
      await generateNextQuiz()
      return
    }

    if (lastAction === 'quiz' && state.currentQuiz === null && state.originalPrompt) {
      await generateInitialQuiz(state.originalPrompt)
      return
    }

    if (lastAction === 'final') {
      await finishSession()
    }
  }

  function reset() {
    requestVersion.current += 1
    setState(createEmptyState())
    setError(null)
    setLoading(false)
    setPhase('idle')
    setLastAction(null)
  }

  async function copyResult(result: FinalResult | null) {
    if (!result) {
      return
    }

    try {
      const text = JSON.stringify(result, null, 2)
      await navigator.clipboard.writeText(text)
    } catch {
      setError('Copy failed in this browser.')
    }
  }

  function exportMarkdown(result: FinalResult | null) {
    if (!result) {
      return
    }

    const markdown = buildMarkdown(result)
    const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')

    link.href = url
    link.download = `${result.title || 'openquiz-result'}.md`
    link.click()

    URL.revokeObjectURL(url)
  }

  return {
    state,
    provider,
    setProvider,
    model,
    setModel: setModelState,
    apiKey,
    setApiKey,
    baseUrl,
    setBaseUrl,
    loading,
    phase,
    error,
    generateInitialQuiz,
    generateNextQuiz,
    chooseOption,
    finishSession,
    retry,
    reset,
    copyResult,
    exportMarkdown,
  }
}
