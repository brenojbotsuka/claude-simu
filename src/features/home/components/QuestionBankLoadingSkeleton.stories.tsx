import type { Meta, StoryObj } from '@storybook/react-vite'
import { QuestionBankLoadingSkeleton } from './QuestionBankLoadingSkeleton'

const meta: Meta<typeof QuestionBankLoadingSkeleton> = {
  component: QuestionBankLoadingSkeleton,
  title: 'features/home/QuestionBankLoadingSkeleton',
}

export default meta
type Story = StoryObj<typeof QuestionBankLoadingSkeleton>

export const Default: Story = {}
