import type { Meta, StoryObj } from '@storybook/react-vite'
import type { IncorrectQuestionRecord } from '@/domain/types'
import { IncorrectQuestionsReview } from './IncorrectQuestionsReview'

const themes = [
  'Fundamentos de LLMs',
  'Prompt Engineering',
  'Segurança e Alinhamento',
  'API e Ferramentas',
]

function makeIncorrect(theme: string, order: number): IncorrectQuestionRecord {
  return {
    questionId: `${theme}-${order}`,
    theme,
    order,
    prompt: `[${theme}] Enunciado da questão ${order}...`,
    chosenOptionText: order % 3 === 0 ? '' : 'Alternativa C',
    correctOptionText: 'Alternativa A',
    justification: 'Justificativa de exemplo.',
  }
}

const incorrectQuestions: IncorrectQuestionRecord[] = [
  makeIncorrect('Fundamentos de LLMs', 2),
  makeIncorrect('Prompt Engineering', 8),
  makeIncorrect('Prompt Engineering', 12),
  makeIncorrect('API e Ferramentas', 45),
  makeIncorrect('API e Ferramentas', 48),
]

const meta: Meta<typeof IncorrectQuestionsReview> = {
  component: IncorrectQuestionsReview,
  title: 'features/exam-report/IncorrectQuestionsReview',
  args: {
    themes,
    incorrectQuestions,
  },
}

export default meta
type Story = StoryObj<typeof IncorrectQuestionsReview>

export const AlgunsComErrosOutrosSem: Story = {}

export const MultiplosExpandidos: Story = {
  parameters: {
    docs: {
      description: {
        story: 'Cada domínio expande independentemente dos demais (type="multiple").',
      },
    },
  },
}
