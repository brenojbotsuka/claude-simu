import type { Meta, StoryObj } from '@storybook/react-vite'
import { MemoryRouter } from 'react-router-dom'
import { fn } from 'storybook/test'
import { TopBar } from './TopBar'

const meta: Meta<typeof TopBar> = {
  component: TopBar,
  title: 'app/TopBar',
  args: {
    onToggleMobileNav: fn(),
  },
  decorators: [
    (Story) => (
      <MemoryRouter>
        <Story />
      </MemoryRouter>
    ),
  ],
}

export default meta
type Story = StoryObj<typeof TopBar>

export const Default: Story = {}

export const SemBotaoDeNavegacao: Story = {
  name: 'Sem botão de navegação (ex. na prova)',
  args: { showNavToggle: false },
}
