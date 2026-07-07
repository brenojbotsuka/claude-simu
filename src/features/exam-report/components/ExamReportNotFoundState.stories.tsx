import type { Meta, StoryObj } from '@storybook/react-vite'
import { MemoryRouter } from 'react-router-dom'
import { ExamReportNotFoundState } from './ExamReportNotFoundState'

const meta: Meta<typeof ExamReportNotFoundState> = {
  component: ExamReportNotFoundState,
  title: 'features/exam-report/ExamReportNotFoundState',
  decorators: [
    (Story) => (
      <MemoryRouter>
        <Story />
      </MemoryRouter>
    ),
  ],
}

export default meta
type Story = StoryObj<typeof ExamReportNotFoundState>

export const Default: Story = {}
