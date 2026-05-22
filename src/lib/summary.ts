import type { QuizHistoryItem, SelectedOption } from '../types/session'

function recentTurns(history: QuizHistoryItem[], currentSelection: SelectedOption[] = []) {
  const turns = history.map((turn) => ({
    question: turn.question,
    selection: turn.selectedOptionLabel ?? '',
  }))

  if (currentSelection.length > 0) {
    turns.push(...currentSelection.map((selection) => ({
      question: selection.question,
      selection: selection.optionLabel,
    })))
  }

  return turns.slice(-5)
}

export function buildSessionSummary({
  originalPrompt,
  history,
  selections,
}: {
  originalPrompt: string
  history: QuizHistoryItem[]
  selections: SelectedOption[]
}) {
  const turns = recentTurns(history, selections)
  const decisionLine = turns.length
    ? turns.map((turn) => `${turn.question} -> ${turn.selection || 'pending'}`).join(' | ')
    : 'No selections yet'

  return [
    `User prompt: ${originalPrompt}`,
    `Key decisions: ${decisionLine}`,
  ].join(' • ')
}

export function buildMarkdown(result: {
  title: string
  summary: string
  sections: Array<{ title: string; content: string[] }>
}) {
  return [
    `# ${result.title}`,
    '',
    result.summary,
    '',
    ...result.sections.flatMap((section) => [
      `## ${section.title}`,
      ...section.content.map((item) => `- ${item}`),
      '',
    ]),
  ]
    .join('\n')
    .trim()
}

