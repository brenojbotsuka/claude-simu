import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { FinalizeExamDialog } from './FinalizeExamDialog'

const meta: Meta<typeof FinalizeExamDialog> = {
  component: FinalizeExamDialog,
  title: 'features/exam-session/FinalizeExamDialog',
  args: {
    open: true,
    unansweredCount: 7,
    onConfirm: fn(),
    onCancel: fn(),
  },
}

export default meta
type Story = StoryObj<typeof FinalizeExamDialog>

export const MultiplasPendentes: Story = {}

export const UmaPendente: Story = {
  args: { unansweredCount: 1 },
}
