import type { Meta, StoryObj } from '@storybook/react-vite'
import { ExamTimer } from './ExamTimer'

function deadlineInMs(ms: number): string {
  return new Date(Date.now() + ms).toISOString()
}

const meta: Meta<typeof ExamTimer> = {
  component: ExamTimer,
  title: 'features/exam-session/ExamTimer',
}

export default meta
type Story = StoryObj<typeof ExamTimer>

export const TempoNormal: Story = {
  args: { deadline: deadlineInMs(102 * 60 * 1000) },
}

export const MenosDeCincoMinutos: Story = {
  args: { deadline: deadlineInMs(4 * 60 * 1000 + 30 * 1000) },
}

export const MenosDeUmMinuto: Story = {
  args: { deadline: deadlineInMs(45 * 1000) },
}

export const Expirado: Story = {
  args: { deadline: deadlineInMs(-1000) },
}
