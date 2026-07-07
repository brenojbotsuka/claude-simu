import type { Meta, StoryObj } from '@storybook/react-vite'
import { AnswerFeedback } from './AnswerFeedback'

const meta: Meta<typeof AnswerFeedback> = {
  component: AnswerFeedback,
  title: 'features/exam-session/AnswerFeedback',
  args: {
    justification: 'LLM significa large language model — um modelo de linguagem de grande escala.',
  },
}

export default meta
type Story = StoryObj<typeof AnswerFeedback>

export const Correta: Story = {
  args: { isCorrect: true },
}

export const Incorreta: Story = {
  args: { isCorrect: false },
}
