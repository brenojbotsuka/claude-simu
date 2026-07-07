import type { Meta, StoryObj } from '@storybook/react-vite'
import { NoMistakesMessage } from './NoMistakesMessage'

const meta: Meta<typeof NoMistakesMessage> = {
  component: NoMistakesMessage,
  title: 'features/exam-report/NoMistakesMessage',
}

export default meta
type Story = StoryObj<typeof NoMistakesMessage>

export const Default: Story = {}
