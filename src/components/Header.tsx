export function Header() {
  return (
    <header className="sticky top-0 z-20 border-b border-white/10 bg-slate-950/70 backdrop-blur-xl">
      <div className="mx-auto flex w-full max-w-5xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-white/5 shadow-[0_10px_30px_rgba(15,23,42,0.35)]">
            <div className="h-5 w-5 rounded-lg bg-gradient-to-br from-cyan-300 via-sky-400 to-emerald-300" />
          </div>
          <div>
            <div className="text-sm font-semibold tracking-[0.24em] text-slate-100 uppercase">
              OpenQuiz
            </div>
            <p className="text-xs text-slate-400">
              Prompt to structured result through guided AI decisions
            </p>
          </div>
        </div>

        <div className="hidden rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-400 sm:block">
          Frontend-only
        </div>
      </div>
    </header>
  )
}

