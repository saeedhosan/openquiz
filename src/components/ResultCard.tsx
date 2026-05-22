import type { FinalResult } from '../types/session'

type ResultCardProps = {
  result: FinalResult
  onCopy: () => void
  onExportMarkdown: () => void
  onRegenerate: () => void
  loading?: boolean
}

export function ResultCard({
  result,
  onCopy,
  onExportMarkdown,
  onRegenerate,
  loading = false,
}: ResultCardProps) {
  return (
    <section className="rounded-[2rem] border border-white/10 bg-gradient-to-b from-white/[0.06] to-white/[0.03] p-4 shadow-[0_24px_80px_rgba(15,23,42,0.28)] backdrop-blur-xl sm:p-6">
      <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="mb-2 text-[11px] font-medium uppercase tracking-[0.24em] text-slate-500">
            Final result
          </div>
          <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            {result.title}
          </h2>
          <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-300 sm:text-base">
            {result.summary}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onCopy}
            className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs font-medium text-slate-200 transition hover:border-cyan-300/30 hover:bg-cyan-300/10 hover:text-white"
          >
            Copy
          </button>
          <button
            type="button"
            onClick={onExportMarkdown}
            className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs font-medium text-slate-200 transition hover:border-cyan-300/30 hover:bg-cyan-300/10 hover:text-white"
          >
            Export markdown
          </button>
          <button
            type="button"
            onClick={onRegenerate}
            disabled={loading}
            className="rounded-full bg-cyan-300 px-4 py-2 text-xs font-semibold text-slate-950 transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? 'Regenerating...' : 'Regenerate'}
          </button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {result.sections.map((section) => (
          <article
            key={section.title}
            className="rounded-[1.5rem] border border-white/10 bg-slate-950/50 p-4"
          >
            <h3 className="text-sm font-semibold uppercase tracking-[0.18em] text-cyan-200">
              {section.title}
            </h3>
            <ul className="mt-3 space-y-2 text-sm leading-6 text-slate-300">
              {section.content.map((item) => (
                <li key={item} className="flex gap-3">
                  <span className="mt-2 h-1.5 w-1.5 flex-none rounded-full bg-cyan-300" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </section>
  )
}

