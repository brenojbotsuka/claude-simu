import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { ExamSummaryCard } from './ExamSummaryCard'

const meta: Meta<typeof ExamSummaryCard> = {
  component: ExamSummaryCard,
  title: 'features/home/ExamSummaryCard',
  args: {
    totalThemeCount: 6,
    canStart: false,
    onStart: fn(),
  },
}

export default meta
type Story = StoryObj<typeof ExamSummaryCard>

export const Desabilitado: Story = {}

export const Habilitado: Story = {
  args: { canStart: true },
}
