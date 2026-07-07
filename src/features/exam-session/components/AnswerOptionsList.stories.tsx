import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { AnswerOptionsList } from './AnswerOptionsList'

const question = {
  id: 'q-1',
  theme: 'Fundamentos de LLMs',
  prompt: 'O que é um LLM?',
  options: [
    { id: 'opt-0', text: 'Um modelo de linguagem de grande escala' },
    { id: 'opt-1', text: 'Um banco de dados relacional' },
    { id: 'opt-2', text: 'Um protocolo de rede' },
    { id: 'opt-3', text: 'Um formato de imagem' },
  ],
  correctOptionId: 'opt-0',
  justification: 'LLM significa large language model.',
}

const meta: Meta<typeof AnswerOptionsList> = {
  component: AnswerOptionsList,
  title: 'features/exam-session/AnswerOptionsList',
  args: {
    question,
    onSelect: fn(),
  },
}

export default meta
type Story = StoryObj<typeof AnswerOptionsList>

export const NaoRespondida: Story = {}

export const RespondidaCorretamente: Story = {
  args: { selectedOptionId: 'opt-0' },
}

export const RespondidaIncorretamente: Story = {
  args: { selectedOptionId: 'opt-1' },
}
