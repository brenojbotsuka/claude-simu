import type { Meta, StoryObj } from '@storybook/react-vite'
import { QuestionStatusIndicator } from './QuestionStatusIndicator'

const meta: Meta<typeof QuestionStatusIndicator> = {
  component: QuestionStatusIndicator,
  title: 'features/exam-session/QuestionStatusIndicator',
  args: {
    theme: 'Fundamentos de LLMs',
    questionNumber: 3,
  },
  render: (args) => (
    <div className="flex gap-2">
      <QuestionStatusIndicator {...args} status="unread" />
      <QuestionStatusIndicator {...args} status="visited" />
      <QuestionStatusIndicator {...args} status="correct" />
      <QuestionStatusIndicator {...args} status="incorrect" />
    </div>
  ),
}

export default meta
type Story = StoryObj<typeof QuestionStatusIndicator>

export const TodosOsEstados: Story = {}

export const QuestaoAtual: Story = {
  args: { status: 'visited', isCurrent: true },
  render: (args) => <QuestionStatusIndicator {...args} />,
}
