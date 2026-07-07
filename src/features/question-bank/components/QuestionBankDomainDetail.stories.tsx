import type { Meta, StoryObj } from '@storybook/react-vite'
import { MemoryRouter } from 'react-router-dom'
import { fn } from 'storybook/test'
import { QuestionBankDomainDetail } from './QuestionBankDomainDetail'
import { mockQuestions, SELECTABLE_THEMES } from '@/test/fixtures/questions.mock'

const domain = SELECTABLE_THEMES[0]
const questionsForDomain = mockQuestions.filter((q) => q.theme === domain)

const meta: Meta<typeof QuestionBankDomainDetail> = {
  component: QuestionBankDomainDetail,
  title: 'features/question-bank/QuestionBankDomainDetail',
  decorators: [
    (Story) => (
      <MemoryRouter>
        <Story />
      </MemoryRouter>
    ),
  ],
  args: {
    status: 'loaded',
    domain,
    questions: questionsForDomain,
    onRetry: fn(),
  },
}

export default meta
type Story = StoryObj<typeof QuestionBankDomainDetail>

export const Carregado: Story = {}

export const Carregando: Story = {
  args: { status: 'loading', questions: [] },
}

export const Erro: Story = {
  args: { status: 'error', questions: [] },
}

export const DominioNaoEncontrado: Story = {
  args: { status: 'not-found', domain: 'Domínio Inexistente', questions: [] },
}
