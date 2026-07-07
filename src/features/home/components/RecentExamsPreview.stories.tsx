import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { RecentExamsPreview } from './RecentExamsPreview'
import type { ExamResult } from '@/domain/types'

const results: ExamResult[] = [
  {
    id: 'r1',
    sessionId: 's1',
    completedAt: '2026-06-28T14:00:00.000Z',
    totalCorrect: 48,
    totalQuestions: 60,
    passed: true,
    themeScores: [
      { theme: 'Fundamentos de LLMs', correct: 13, total: 15 },
      { theme: 'Prompt Engineering', correct: 12, total: 15 },
      { theme: 'API e Ferramentas', correct: 11, total: 15 },
      { theme: 'Agentes', correct: 12, total: 15 },
    ],
    durationMs: (1 * 60 + 42) * 60_000,
  },
  {
    id: 'r2',
    sessionId: 's2',
    completedAt: '2026-06-21T14:00:00.000Z',
    totalCorrect: 39,
    totalQuestions: 60,
    passed: false,
    themeScores: [
      { theme: 'Segurança e Alinhamento', correct: 9, total: 15 },
      { theme: 'Avaliação e Métricas', correct: 10, total: 15 },
      { theme: 'API e Ferramentas', correct: 10, total: 15 },
      { theme: 'Prompt Engineering', correct: 10, total: 15 },
    ],
    durationMs: (1 * 60 + 58) * 60_000,
  },
]

const meta: Meta<typeof RecentExamsPreview> = {
  component: RecentExamsPreview,
  title: 'features/home/RecentExamsPreview',
  args: {
    status: 'loaded',
    results,
    onRetry: fn(),
    onViewAll: fn(),
    onStartFirstExam: fn(),
  },
}

export default meta
type Story = StoryObj<typeof RecentExamsPreview>

export const ComDados: Story = {}

export const Vazio: Story = {
  args: { results: [] },
}

export const Carregando: Story = {
  args: { status: 'loading', results: [] },
}

export const Erro: Story = {
  args: { status: 'error', results: [] },
}
