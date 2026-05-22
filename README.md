# OpenQuiz

![OpenQuiz screenshot](docs/screenshot.png)

Minimal AI-powered progressive quiz builder that turns one prompt into guided decisions and a structured final result.

## Features

- Prompt-to-quiz workflow
- Single-select option cards
- Progressive AI clarification
- Final structured result
- Copy, regenerate, and export Markdown
- Frontend-only, no backend or database

## Useges

1. Enter a prompt.
2. Choose a provider and model.
3. Add the required API key or local base URL.
4. Click Generate.
5. Select options as the quiz progresses.
6. Click Done to get the final result.

## Configure

Create a `.env` file from `.env.example`:

```bash
VITE_AI_GATEWAY_API_KEY=
VITE_OPENROUTER_API_KEY=
VITE_LOCAL_AI_BASE_URL=http://localhost:1234/v1
```
