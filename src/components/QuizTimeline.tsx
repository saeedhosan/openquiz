import type { FinalResult, QuizHistoryItem } from '../types/session'
import { LoadingState } from './LoadingState'
import { QuizCard } from './QuizCard'
import { ResultCard } from './ResultCard'

type QuizTimelineProps = {
  history: QuizHistoryItem[]
  currentQuiz: QuizHistoryItem | null
  loading: boolean
  loadingLabel: string
  finalResult: FinalResult | null
  onSelectOption: (optionId: string) => void
  onCopy: () => void
  onExportMarkdown: () => void
  onRegenerate: () => void
}

export function QuizTimeline({
  history,
  currentQuiz,
  loading,
  loadingLabel,
  finalResult,
  onSelectOption,
  onCopy,
  onExportMarkdown,
  onRegenerate,
}: QuizTimelineProps) {
  return (
    <section className="space-y-4">
      {history.length > 0 ? (
        <div className="flex items-center gap-3 px-1">
          <div className="h-8 w-px bg-gradient-to-b from-cyan-300/0 via-cyan-300/60 to-cyan-300/0" />
          <div className="text-xs uppercase tracking-[0.24em] text-slate-500">
            Decision timeline
          </div>
        </div>
      ) : null}

      <div className="space-y-4">
        {history.map((quiz) => (
          <QuizCard key={`${quiz.question}-${quiz.selectedOptionId ?? 'history'}`} quiz={quiz} />
        ))}

        {currentQuiz ? (
          <QuizCard
            quiz={currentQuiz}
            isCurrent
            onSelectOption={onSelectOption}
            disabled={loading}
          />
        ) : null}

        {loading ? <LoadingState label={loadingLabel} /> : null}
      </div>

      {finalResult ? (
        <div className="pt-3">
          <ResultCard
            result={finalResult}
            onCopy={onCopy}
            onExportMarkdown={onExportMarkdown}
            onRegenerate={onRegenerate}
            loading={loading}
          />
        </div>
      ) : null}
    </section>
  )
}

