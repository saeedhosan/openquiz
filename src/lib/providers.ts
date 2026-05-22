import type { Provider, ProviderMeta } from '../types/session'

export const PROVIDERS: ProviderMeta[] = [
  {
    id: 'gateway',
    label: 'AI Gateway',
    description: 'Broad model access through Vercel AI Gateway. Use provider/model strings like `anthropic/claude-sonnet-4.5` or `meta/llama-3.3-70b-instruct`.',
    requiresApiKey: true,
    requiresBaseUrl: false,
    defaultModel: 'meta/llama-3.3-70b-instruct',
    sampleModels: [
      'meta/llama-3.3-70b-instruct',
      'mistralai/mistral-small-3.1-24b-instruct',
      'deepseek/deepseek-v3',
    ],
  },
  {
    id: 'openrouter',
    label: 'OpenRouter',
    description: 'Hundreds of models behind one API key, including many open-source options.',
    requiresApiKey: true,
    requiresBaseUrl: false,
    defaultModel: 'meta-llama/llama-3.1-405b-instruct',
    sampleModels: [
      'meta-llama/llama-3.1-405b-instruct',
      'mistralai/mistral-small-3.1-24b-instruct',
      'deepseek/deepseek-chat-v3-0324',
    ],
  },
  {
    id: 'browser-core',
    label: 'Browser AI',
    description: 'Chrome and Edge native on-device AI. No key required.',
    requiresApiKey: false,
    requiresBaseUrl: false,
    sampleModels: ['Built-in browser model'],
  },
  {
    id: 'webllm',
    label: 'WebLLM',
    description: 'Open-source in-browser models powered by WebLLM. No API key required.',
    requiresApiKey: false,
    requiresBaseUrl: false,
    defaultModel: 'Qwen3-0.6B-q0f16-MLC',
    sampleModels: [
      'Qwen3-0.6B-q0f16-MLC',
      'Llama-3.1-8B-Instruct-q4f16_1-MLC',
      'Phi-4-mini-instruct-q4f16_1-MLC',
    ],
  },
  {
    id: 'transformers',
    label: 'Transformers.js',
    description: 'Open-source in-browser models from Hugging Face via Transformers.js.',
    requiresApiKey: false,
    requiresBaseUrl: false,
    defaultModel: 'HuggingFaceTB/SmolLM2-360M-Instruct',
    sampleModels: [
      'HuggingFaceTB/SmolLM2-360M-Instruct',
      'Qwen/Qwen2.5-0.5B-Instruct',
      'microsoft/Phi-3-mini-4k-instruct',
    ],
  },
  {
    id: 'local-compatible',
    label: 'OpenAI Compatible Local',
    description: 'LM Studio, Ollama, or any OpenAI-compatible local server.',
    requiresApiKey: false,
    requiresBaseUrl: true,
    defaultModel: 'llama3.1',
    sampleModels: ['llama3.1', 'qwen2.5', 'mistral'],
  },
]

export function getProviderMeta(provider: Provider) {
  return PROVIDERS.find((entry) => entry.id === provider) ?? PROVIDERS[0]
}

