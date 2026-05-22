import type { FinalResult, QuizHistoryItem, SelectedOption } from '../types/session'

export const SYSTEM_PROMPT = [
  'You are a structured quiz engine for an AI-guided decision builder.',
  'Ask only ONE focused question at a time.',
  'Return at most 5 options.',
  'Questions must progressively narrow the user intent.',
  'Avoid repeating prior topics.',
  'Use the original prompt, previous questions, previous selections, and session summary heavily.',
  'Keep questions concise and highly actionable.',
  'Optimize for a strong final structured result.',
  'Return ONLY valid JSON.',
  'Never return markdown.',
  'Never explain outside JSON.',
].join(' ')

function formatHistory(history: QuizHistoryItem[]) {
  return history.map((turn, index) => ({
    index: index + 1,
    question: turn.question,
    selectedOption: turn.selectedOptionLabel ? turn.selectedOptionLabel : null,
  }))
}

function formatSelections(selections: SelectedOption[]) {
  return selections.map((selection, index) => ({
    index: index + 1,
    question: selection.question,
    option: selection.optionLabel,
  }))
}

export function buildQuizPrompt({
  originalPrompt,
  history,
  selections,
  sessionSummary,
}: {
  originalPrompt: string
  history: QuizHistoryItem[]
  selections: SelectedOption[]
  sessionSummary: string
}) {
  return [
    'Generate the next quiz response as JSON with this shape:',
    '{"type":"quiz","question":"...","description":"...","options":[{"id":"...","label":"..."}],"canFinish":true}',
    'Constraints:',
    '- One question only',
    '- Max 5 options',
    '- Keep options distinct and useful',
    '- `canFinish` should be true when enough information has been gathered',
    '- Do not repeat earlier question topics',
    '- Make the next question more specific than the previous ones',
    '',
    `Original prompt: ${originalPrompt}`,
    `Session summary: ${sessionSummary || 'None yet'}`,
    `Previous questions: ${JSON.stringify(formatHistory(history))}`,
    `Previous selections: ${JSON.stringify(formatSelections(selections))}`,
  ].join('\n')
}

export function buildFinalPrompt({
  originalPrompt,
  history,
  selections,
  sessionSummary,
}: {
  originalPrompt: string
  history: QuizHistoryItem[]
  selections: SelectedOption[]
  sessionSummary: string
}) {
  return [
    'Generate the final structured result as JSON with this shape:',
    '{"type":"result","title":"...","summary":"...","sections":[{"title":"...","content":["..."]}]}',
    'Constraints:',
    '- Create a polished final result',
    '- Use concise sections with bullet-like content arrays',
    '- Avoid repeating the same idea across sections',
    '- Make the result specific to the selections and original prompt',
    '- Return only valid JSON',
    '',
    `Original prompt: ${originalPrompt}`,
    `Session summary: ${sessionSummary || 'None yet'}`,
    `Previous questions: ${JSON.stringify(formatHistory(history))}`,
    `Previous selections: ${JSON.stringify(formatSelections(selections))}`,
  ].join('\n')
}

export function defaultEmptyResult(): FinalResult {
  return {
    type: 'result',
    title: '',
    summary: '',
    sections: [],
  }
}

