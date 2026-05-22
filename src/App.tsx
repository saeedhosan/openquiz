import { useEffect, useRef, useState } from 'react'
import { Header } from './components/Header'
import { PromptInput } from './components/PromptInput'
import { QuizTimeline } from './components/QuizTimeline'
import { getProviderMeta } from './lib/providers'
import { useSession } from './hooks/useSession'

function App() {
  const {
    state,
    provider,
    setProvider,
    model,
    setModel,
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
  } = useSession()
  const [prompt, setPrompt] = useState('')
  const timelineRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    timelineRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'end',
    })
  }, [state.quizHistory.length, state.currentQuiz, state.finalResult, loading])

  const loadingLabel =
    phase === 'final'
      ? 'Generating final result...'
      : state.quizHistory.length > 0
        ? 'Generating next question...'
        : 'Thinking...'
  const providerMeta = getProviderMeta(provider)

  return (
    <div className="min-h-screen text-slate-100">
      <Header />

      <main className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-3xl flex-col gap-5">
          <PromptInput
            prompt={prompt}
            setPrompt={setPrompt}
            onGenerate={() => generateInitialQuiz(prompt)}
            loading={loading}
            provider={provider}
            setProvider={setProvider}
            model={model}
            setModel={setModel}
            apiKey={apiKey}
            setApiKey={setApiKey}
            baseUrl={baseUrl}
            setBaseUrl={setBaseUrl}
          />

          {error ? (
            <div className="rounded-[1.5rem] border border-rose-400/20 bg-rose-400/10 p-4 text-sm text-rose-100">
              <div className="font-medium">Something went wrong.</div>
              <div className="mt-1 text-rose-100/80">{error}</div>
              <button
                type="button"
                onClick={retry}
                className="mt-3 rounded-full border border-rose-200/20 bg-white/10 px-4 py-2 text-xs font-medium text-white transition hover:bg-white/15"
              >
                Retry
              </button>
            </div>
          ) : null}

          <div ref={timelineRef} className="pb-28">
            <QuizTimeline
              history={state.quizHistory}
              currentQuiz={state.currentQuiz}
              loading={loading}
              loadingLabel={loadingLabel}
              finalResult={state.finalResult}
              onSelectOption={chooseOption}
              onCopy={() => copyResult(state.finalResult)}
              onExportMarkdown={() => exportMarkdown(state.finalResult)}
              onRegenerate={finishSession}
            />
          </div>
        </div>
      </main>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-white/10 bg-slate-950/80 backdrop-blur-xl">
        <div className="mx-auto flex w-full max-w-5xl flex-col gap-3 px-4 py-3 sm:px-6 lg:px-8 md:flex-row md:items-center md:justify-between">
          <div className="text-xs text-slate-500">
            {state.currentQuiz
              ? 'Select an option and the next question appears automatically.'
              : 'Generate a prompt to begin the guided flow.'}
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={generateNextQuiz}
              disabled={
                loading ||
                !state.currentQuiz?.selectedOptionId ||
                (providerMeta.requiresApiKey && !apiKey.trim()) ||
                (providerMeta.requiresBaseUrl && !baseUrl.trim())
              }
              className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-slate-200 transition hover:border-cyan-300/30 hover:bg-cyan-300/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
            >
              Continue
            </button>
            <button
              type="button"
              onClick={finishSession}
              disabled={loading || !state.currentQuiz}
              className="rounded-full bg-cyan-300 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Done
            </button>
            <button
              type="button"
              onClick={reset}
              className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-slate-300 transition hover:border-white/20 hover:bg-white/10 hover:text-white"
            >
              Reset session
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default App
