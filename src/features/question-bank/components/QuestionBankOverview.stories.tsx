import type { Meta, StoryObj } from '@storybook/react-vite'
import { MemoryRouter } from 'react-router-dom'
import { fn } from 'storybook/test'
import { QuestionBankOverview } from './QuestionBankOverview'
import { deriveThemeSummaries } from '@/domain/theme'
import { mockQuestions } from '@/test/fixtures/questions.mock'

const summaries = deriveThemeSummaries(mockQuestions)

const meta: Meta<typeof QuestionBankOverview> = {
  component: QuestionBankOverview,
  title: 'features/question-bank/QuestionBankOverview',
  decorators: [
    (Story) => (
      <MemoryRouter>
        <Story />
      </MemoryRouter>
    ),
  ],
  args: {
    status: 'loaded',
    summaries,
    onRetry: fn(),
  },
}

export default meta
type Story = StoryObj<typeof QuestionBankOverview>

export const Carregado: Story = {}

export const Carregando: Story = {
  args: { status: 'loading', summaries: [] },
}

export const Erro: Story = {
  args: { status: 'error', summaries: [] },
}
