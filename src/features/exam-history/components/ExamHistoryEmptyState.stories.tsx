import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { ExamHistoryEmptyState } from './ExamHistoryEmptyState'

const meta: Meta<typeof ExamHistoryEmptyState> = {
  component: ExamHistoryEmptyState,
  title: 'features/exam-history/ExamHistoryEmptyState',
  args: {
    onStartFirstExam: fn(),
  },
}

export default meta
type Story = StoryObj<typeof ExamHistoryEmptyState>

export const Default: Story = {}
