import type { QuizHistoryItem } from '../types/session'

type QuizCardProps = {
  quiz: QuizHistoryItem
  isCurrent?: boolean
  onSelectOption?: (optionId: string) => void
  disabled?: boolean
}

export function QuizCard({
  quiz,
  isCurrent = false,
  onSelectOption,
  disabled = false,
}: QuizCardProps) {
  return (
    <article className="rounded-[1.75rem] border border-white/10 bg-slate-950/55 p-4 shadow-[0_20px_50px_rgba(15,23,42,0.22)] backdrop-blur-xl sm:p-5">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <div className="mb-2 flex items-center gap-2">
            <span className="inline-flex h-2 w-2 rounded-full bg-cyan-300" />
            <span className="text-[11px] font-medium uppercase tracking-[0.24em] text-slate-500">
              {isCurrent ? 'Current decision' : 'Previous decision'}
            </span>
          </div>
          <h3 className="text-lg font-semibold text-white">{quiz.question}</h3>
          {quiz.description ? (
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">
              {quiz.description}
            </p>
          ) : null}
        </div>

        {quiz.canFinish ? (
          <span className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1 text-[11px] font-medium text-emerald-200">
            Can finish
          </span>
        ) : null}
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        {quiz.options.map((option) => {
          const selected = quiz.selectedOptionId === option.id

          return (
            <button
              key={option.id}
              type="button"
              disabled={disabled || !onSelectOption}
              onClick={() => onSelectOption?.(option.id)}
              className={[
                'group relative overflow-hidden rounded-2xl border px-4 py-3 text-left text-sm transition',
                'bg-white/5 hover:border-cyan-300/30 hover:bg-cyan-300/10',
                selected
                  ? 'border-cyan-300/40 bg-cyan-300/15 text-white shadow-[0_0_0_1px_rgba(125,211,252,0.15)]'
                  : 'border-white/10 text-slate-300',
                disabled || !onSelectOption
                  ? 'cursor-not-allowed opacity-80'
                  : 'cursor-pointer',
              ].join(' ')}
            >
              <div className="flex items-center justify-between gap-3">
                <span className="font-medium">{option.label}</span>
                <span
                  className={[
                    'flex h-5 w-5 items-center justify-center rounded-full border text-[11px] transition',
                    selected
                      ? 'border-cyan-300 bg-cyan-300 text-slate-950'
                      : 'border-white/10 bg-white/5 text-transparent',
                  ].join(' ')}
                >
                  ✓
                </span>
              </div>
            </button>
          )
        })}
      </div>

      {quiz.selectedOptionLabel ? (
        <div className="mt-4 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-slate-300">
          Selected: <span className="font-medium text-white">{quiz.selectedOptionLabel}</span>
        </div>
      ) : null}
    </article>
  )
}
