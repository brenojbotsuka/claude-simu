import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import type { ExamResult } from '@/domain/types'
import { ExamHistoryList } from './ExamHistoryList'

const results: ExamResult[] = [
  {
    id: 'r1',
    sessionId: 's1',
    completedAt: '2026-07-07T14:00:00.000Z',
    totalCorrect: 46,
    totalQuestions: 60,
    passed: true,
    themeScores: [
      { theme: 'Fundamentos de LLMs', correct: 13, total: 15 },
      { theme: 'Prompt Engineering', correct: 12, total: 15 },
      { theme: 'API e Ferramentas', correct: 11, total: 15 },
      { theme: 'Agentes', correct: 10, total: 15 },
    ],
    durationMs: (1 * 60 + 37) * 60_000,
    endReason: 'submitted',
    incorrectQuestions: [],
  },
  {
    id: 'r2',
    sessionId: 's2',
    completedAt: '2026-07-05T14:00:00.000Z',
    totalCorrect: 38,
    totalQuestions: 60,
    passed: false,
    themeScores: [
      { theme: 'Segurança e Alinhamento', correct: 9, total: 15 },
      { theme: 'Avaliação e Métricas', correct: 10, total: 15 },
      { theme: 'API e Ferramentas', correct: 9, total: 15 },
      { theme: 'Prompt Engineering', correct: 10, total: 15 },
    ],
    durationMs: 2 * 60 * 60_000,
    endReason: 'expired',
    incorrectQuestions: [],
  },
]

const meta: Meta<typeof ExamHistoryList> = {
  component: ExamHistoryList,
  title: 'features/exam-history/ExamHistoryList',
  args: {
    results,
    onSelect: fn(),
  },
}

export default meta
type Story = StoryObj<typeof ExamHistoryList>

export const Default: Story = {}
