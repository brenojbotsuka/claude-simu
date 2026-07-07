import type { Meta, StoryObj } from '@storybook/react-vite'
import { QuestionLegend } from './QuestionLegend'

const meta: Meta<typeof QuestionLegend> = {
  component: QuestionLegend,
  title: 'features/exam-session/QuestionLegend',
}

export default meta
type Story = StoryObj<typeof QuestionLegend>

export const Default: Story = {}
