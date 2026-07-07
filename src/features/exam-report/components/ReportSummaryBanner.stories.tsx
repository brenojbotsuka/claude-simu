import type { Meta, StoryObj } from '@storybook/react-vite'
import { ReportSummaryBanner } from './ReportSummaryBanner'

const meta: Meta<typeof ReportSummaryBanner> = {
  component: ReportSummaryBanner,
  title: 'features/exam-report/ReportSummaryBanner',
  args: {
    passed: true,
    totalCorrect: 46,
    totalQuestions: 60,
    endReason: 'submitted',
  },
}

export default meta
type Story = StoryObj<typeof ReportSummaryBanner>

export const AprovadoSubmitted: Story = {}

export const ReprovadoSubmitted: Story = {
  args: { passed: false, totalCorrect: 39, totalQuestions: 60 },
}

export const ReprovadoExpired: Story = {
  args: { passed: false, totalCorrect: 30, totalQuestions: 60, endReason: 'expired' },
}
