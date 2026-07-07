import type { Meta, StoryObj } from '@storybook/react-vite'
import { answerQuestion } from '@/domain/examSession'
import {
  makeFreshMockExamSession,
  makeInProgressMockExamSession,
} from '@/test/fixtures/examSession.mock'
import { ExamProgressSidebar } from './ExamProgressSidebar'

const meta: Meta<typeof ExamProgressSidebar> = {
  component: ExamProgressSidebar,
  title: 'features/exam-session/ExamProgressSidebar',
}

export default meta
type Story = StoryObj<typeof ExamProgressSidebar>

export const ParcialmenteRespondido: Story = {
  args: { session: makeInProgressMockExamSession() },
}

export const TudoRespondido: Story = {
  args: {
    session: (() => {
      let session = makeFreshMockExamSession()
      for (const question of session.questions) {
        session = answerQuestion(session, question.id, question.correctOptionId)
      }
      return session
    })(),
  },
}

export const DominioColapsado: Story = {
  name: 'Domínio colapsado (fora do grupo atual)',
  args: { session: makeFreshMockExamSession() },
}
