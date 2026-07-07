import type { Meta, StoryObj } from '@storybook/react-vite'
import { IncorrectQuestionCard } from './IncorrectQuestionCard'

const baseQuestion = {
  questionId: 'q-42',
  theme: 'API e Ferramentas',
  order: 42,
  prompt: 'Qual o propósito principal do `tool_choice` na API de mensagens?',
  chosenOptionText: 'Definir o modelo usado na chamada',
  correctOptionText: 'Controlar se e quando o modelo deve usar uma ferramenta',
  justification:
    '`tool_choice` controla o comportamento de invocação de ferramentas, não a seleção de modelo.',
}

const meta: Meta<typeof IncorrectQuestionCard> = {
  component: IncorrectQuestionCard,
  title: 'features/exam-report/IncorrectQuestionCard',
  args: {
    question: baseQuestion,
  },
}

export default meta
type Story = StoryObj<typeof IncorrectQuestionCard>

export const RespostaErrada: Story = {}

export const SemResposta: Story = {
  args: {
    question: { ...baseQuestion, chosenOptionText: '' },
  },
}
