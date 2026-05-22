import { PROVIDERS, getProviderMeta } from '../lib/providers'
import type { Provider } from '../types/session'

const EXAMPLES = [
  'I want SaaS ideas',
  'Create marketing strategy',
  'Generate startup idea',
  'Build landing page plan',
]

type PromptInputProps = {
  prompt: string
  setPrompt: (value: string) => void
  onGenerate: () => void
  loading: boolean
  provider: Provider
  setProvider: (value: Provider) => void
  model: string
  setModel: (value: string) => void
  apiKey: string
  setApiKey: (value: string) => void
  baseUrl: string
  setBaseUrl: (value: string) => void
}

export function PromptInput({
  prompt,
  setPrompt,
  onGenerate,
  loading,
  provider,
  setProvider,
  model,
  setModel,
  apiKey,
  setApiKey,
  baseUrl,
  setBaseUrl,
}: PromptInputProps) {
  const meta = getProviderMeta(provider)

  return (
    <section className="rounded-[2rem] border border-white/10 bg-white/[0.045] p-4 shadow-[0_30px_80px_rgba(15,23,42,0.25)] backdrop-blur-xl sm:p-6">
      <div className="mb-4 flex flex-col gap-2">
        <h2 className="text-lg font-semibold text-white">Start with one prompt</h2>
        <p className="text-sm text-slate-400">
          The app will turn your idea into a guided sequence of small decisions.
        </p>
      </div>

      <div className="grid gap-3 md:grid-cols-[1fr_auto]">
        <textarea
          value={prompt}
          onChange={(event) => setPrompt(event.target.value)}
          placeholder="I want SaaS ideas"
          rows={5}
          disabled={loading}
          className="min-h-[150px] w-full resize-none rounded-[1.5rem] border border-white/10 bg-slate-950/60 px-4 py-4 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-300/40 focus:ring-2 focus:ring-cyan-300/10"
        />

        <div className="flex flex-col gap-3 md:w-52">
          <button
            type="button"
            onClick={onGenerate}
            disabled={
              loading ||
              !prompt.trim() ||
              (meta.requiresApiKey && !apiKey.trim()) ||
              (meta.requiresBaseUrl && !baseUrl.trim())
            }
            className="inline-flex items-center justify-center rounded-[1.4rem] bg-gradient-to-r from-cyan-300 to-sky-400 px-5 py-4 text-sm font-semibold text-slate-950 shadow-[0_16px_40px_rgba(56,189,248,0.28)] transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-950/30 border-t-slate-950" />
                Generating
              </span>
            ) : (
              'Generate'
            )}
          </button>

          <div className="rounded-[1.4rem] border border-white/10 bg-slate-950/50 p-3 text-xs text-slate-400">
            {meta.requiresApiKey
              ? 'Add your API key to start.'
              : 'No key required for this provider.'}
            <div className="mt-2 text-[11px] text-slate-500">
              {meta.requiresBaseUrl
                ? 'Base URL is also stored in your browser only.'
                : 'Stored in your browser only.'}
            </div>
          </div>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {EXAMPLES.map((example) => (
          <button
            key={example}
            type="button"
            onClick={() => setPrompt(example)}
            disabled={loading}
            className="rounded-full border border-white/10 bg-white/5 px-3 py-2 text-xs text-slate-300 transition hover:border-cyan-300/30 hover:bg-cyan-300/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
          >
            {example}
          </button>
        ))}
      </div>

      <div className="mt-5 grid gap-3 md:grid-cols-3">
        <label className="space-y-2">
          <span className="text-xs font-medium uppercase tracking-[0.2em] text-slate-500">
            Provider
          </span>
          <select
            value={provider}
            onChange={(event) => setProvider(event.target.value as Provider)}
            disabled={loading}
            className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-sm text-white outline-none transition focus:border-cyan-300/40 focus:ring-2 focus:ring-cyan-300/10 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {PROVIDERS.map((entry) => (
              <option key={entry.id} value={entry.id}>
                {entry.label}
              </option>
            ))}
          </select>
        </label>

        <label className="space-y-2">
          <span className="text-xs font-medium uppercase tracking-[0.2em] text-slate-500">
            Model
          </span>
          <input
            value={model}
            onChange={(event) => setModel(event.target.value)}
            disabled={loading}
            placeholder={meta.defaultModel || meta.sampleModels[0] || 'Choose a model'}
            className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-300/40 focus:ring-2 focus:ring-cyan-300/10 disabled:cursor-not-allowed disabled:opacity-50"
          />
        </label>

        {meta.requiresBaseUrl ? (
          <label className="space-y-2">
            <span className="text-xs font-medium uppercase tracking-[0.2em] text-slate-500">
              Base URL
            </span>
            <input
              value={baseUrl}
              onChange={(event) => setBaseUrl(event.target.value)}
              disabled={loading}
              placeholder="http://localhost:1234/v1"
              className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-300/40 focus:ring-2 focus:ring-cyan-300/10 disabled:cursor-not-allowed disabled:opacity-50"
            />
          </label>
        ) : meta.requiresApiKey ? (
          <label className="space-y-2">
            <span className="text-xs font-medium uppercase tracking-[0.2em] text-slate-500">
              API key
            </span>
            <input
              value={apiKey}
              onChange={(event) => setApiKey(event.target.value)}
              disabled={loading || !meta.requiresApiKey}
              type="password"
              placeholder={
                provider === 'gateway'
                  ? 'AI_GATEWAY_API_KEY'
                  : provider === 'openrouter'
                    ? 'OpenRouter API key'
                    : 'Optional'
              }
              className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-300/40 focus:ring-2 focus:ring-cyan-300/10 disabled:cursor-not-allowed disabled:opacity-50"
            />
          </label>
        ) : (
          <div className="rounded-2xl border border-white/10 bg-slate-950/45 px-4 py-3 text-sm text-slate-400">
            No credentials required for this provider.
            <div className="mt-1 text-[11px] text-slate-500">
              Pick a built-in model or a local open-source model.
            </div>
          </div>
        )}
      </div>

      <div className="mt-4 rounded-[1.4rem] border border-white/10 bg-slate-950/35 p-4 text-xs text-slate-400">
        <div className="font-medium text-slate-200">{meta.label}</div>
        <p className="mt-1 leading-5">{meta.description}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {meta.sampleModels.map((sample) => (
            <button
              key={sample}
              type="button"
              onClick={() => setModel(sample)}
              disabled={loading || !sample || sample === 'Built-in browser model'}
              className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-[11px] text-slate-300 transition hover:border-cyan-300/30 hover:bg-cyan-300/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
            >
              {sample}
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}
