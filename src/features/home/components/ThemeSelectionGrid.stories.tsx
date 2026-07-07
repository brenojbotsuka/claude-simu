import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { ThemeSelectionGrid } from './ThemeSelectionGrid'
import { deriveThemeSummaries } from '@/domain/theme'
import { mockQuestions } from '@/test/fixtures/questions.mock'

const summaries = deriveThemeSummaries(mockQuestions)

const meta: Meta<typeof ThemeSelectionGrid> = {
  component: ThemeSelectionGrid,
  title: 'features/home/ThemeSelectionGrid',
  args: {
    summaries,
    onToggleTheme: fn(),
  },
}

export default meta
type Story = StoryObj<typeof ThemeSelectionGrid>

export const ZeroSelecionados: Story = {
  args: { selectedThemeIds: [] },
}

export const DoisSelecionados: Story = {
  args: { selectedThemeIds: summaries.slice(0, 2).map((s) => s.theme) },
}

export const QuatroSelecionados: Story = {
  args: { selectedThemeIds: summaries.slice(0, 4).map((s) => s.theme) },
}
