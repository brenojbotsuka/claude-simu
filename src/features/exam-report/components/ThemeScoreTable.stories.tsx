import type { Meta, StoryObj } from '@storybook/react-vite'
import { ThemeScoreTable } from './ThemeScoreTable'

const meta: Meta<typeof ThemeScoreTable> = {
  component: ThemeScoreTable,
  title: 'features/exam-report/ThemeScoreTable',
  args: {
    themeScores: [
      { theme: 'Fundamentos de LLMs', correct: 13, total: 15 },
      { theme: 'Prompt Engineering', correct: 11, total: 15 },
      { theme: 'Segurança e Alinhamento', correct: 12, total: 15 },
      { theme: 'API e Ferramentas', correct: 10, total: 15 },
    ],
  },
}

export default meta
type Story = StoryObj<typeof ThemeScoreTable>

export const Default: Story = {}
