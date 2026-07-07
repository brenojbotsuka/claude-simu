import type { Meta, StoryObj } from '@storybook/react-vite'
import { MemoryRouter } from 'react-router-dom'
import { SidebarNav } from './SidebarNav'

const meta: Meta<typeof SidebarNav> = {
  component: SidebarNav,
  title: 'app/SidebarNav',
  decorators: [
    (Story, context) => (
      <MemoryRouter initialEntries={[context.parameters.initialRoute ?? '/']}>
        <div className="w-64 border-2 border-foreground">
          <Story />
        </div>
      </MemoryRouter>
    ),
  ],
}

export default meta
type Story = StoryObj<typeof SidebarNav>

export const InicioAtivo: Story = {
  parameters: { initialRoute: '/' },
}

export const BancoDeQuestoesAtivo: Story = {
  parameters: { initialRoute: '/banco-de-questoes' },
}
