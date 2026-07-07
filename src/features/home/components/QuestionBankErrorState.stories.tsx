import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { QuestionBankErrorState } from './QuestionBankErrorState'

const meta: Meta<typeof QuestionBankErrorState> = {
  component: QuestionBankErrorState,
  title: 'features/home/QuestionBankErrorState',
  args: {
    onRetry: fn(),
  },
}

export default meta
type Story = StoryObj<typeof QuestionBankErrorState>

export const Default: Story = {}
