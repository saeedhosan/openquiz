type LoadingStateProps = {
  label: string
}

export function LoadingState({ label }: LoadingStateProps) {
  return (
    <div className="rounded-[1.75rem] border border-white/10 bg-slate-950/50 p-4 shadow-[0_20px_50px_rgba(15,23,42,0.18)] backdrop-blur-xl sm:p-5">
      <div className="mb-4 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-white/10 bg-white/5">
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-cyan-300/25 border-t-cyan-300" />
        </div>
        <div>
          <div className="text-sm font-medium text-white">{label}</div>
          <div className="text-xs text-slate-500">Refining the next step</div>
        </div>
      </div>

      <div className="space-y-3">
        <div className="h-4 w-2/3 animate-pulse rounded-full bg-white/[0.08]" />
        <div className="h-4 w-5/6 animate-pulse rounded-full bg-white/[0.08]" />
        <div className="h-24 animate-pulse rounded-[1.4rem] bg-white/[0.06]" />
      </div>
    </div>
  )
}
