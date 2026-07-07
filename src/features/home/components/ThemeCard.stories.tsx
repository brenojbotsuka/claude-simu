import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { ThemeCard } from './ThemeCard'

const meta: Meta<typeof ThemeCard> = {
  component: ThemeCard,
  title: 'features/home/ThemeCard',
  args: {
    theme: 'Fundamentos de LLMs',
    questionCount: 15,
    selected: false,
    onToggle: fn(),
  },
}

export default meta
type Story = StoryObj<typeof ThemeCard>

export const Default: Story = {}

export const Selected: Story = {
  args: { selected: true },
}

export const DisabledLimiteAtingido: Story = {
  args: {
    disabledReason: 'Você já selecionou 4 temas',
  },
}

export const DisabledQuestoesInsuficientes: Story = {
  args: {
    questionCount: 8,
    disabledReason: 'Só 8 questões disponíveis (mínimo 15)',
  },
}
