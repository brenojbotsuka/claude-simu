import type { Meta, StoryObj } from '@storybook/react-vite'
import { ReportStatsCards } from './ReportStatsCards'

const meta: Meta<typeof ReportStatsCards> = {
  component: ReportStatsCards,
  title: 'features/exam-report/ReportStatsCards',
  args: {
    durationMs: (1 * 60 + 37) * 60_000,
    totalQuestions: 60,
    totalCorrect: 46,
  },
}

export default meta
type Story = StoryObj<typeof ReportStatsCards>

export const Default: Story = {}
