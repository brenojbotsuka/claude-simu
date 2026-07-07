import type { Meta, StoryObj } from '@storybook/react-vite'
import { MemoryRouter } from 'react-router-dom'
import { ExamSessionNotFoundState } from './ExamSessionNotFoundState'

const meta: Meta<typeof ExamSessionNotFoundState> = {
  component: ExamSessionNotFoundState,
  title: 'features/exam-session/ExamSessionNotFoundState',
  decorators: [
    (Story) => (
      <MemoryRouter>
        <Story />
      </MemoryRouter>
    ),
  ],
}

export default meta
type Story = StoryObj<typeof ExamSessionNotFoundState>

export const Default: Story = {}
