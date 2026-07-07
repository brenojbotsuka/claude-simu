import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { QuestionPanel } from './QuestionPanel'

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

const meta: Meta<typeof QuestionPanel> = {
  component: QuestionPanel,
  title: 'features/exam-session/QuestionPanel',
  args: {
    question,
    onSelect: fn(),
    onAdvance: fn(),
    onViewResult: fn(),
    hasNextUnanswered: true,
  },
}

export default meta
type Story = StoryObj<typeof QuestionPanel>

export const NaoRespondida: Story = {}

export const Respondida: Story = {
  args: { selectedOptionId: 'opt-1' },
}

export const VerResultado: Story = {
  name: 'Última respondida (Ver resultado)',
  args: { selectedOptionId: 'opt-0', hasNextUnanswered: false },
}
