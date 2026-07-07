import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import type { Question } from '@/domain/types'
import { QuestionPanel } from './QuestionPanel'

const question: Question = {
  id: 'q-1',
  theme: 'Fundamentos de LLMs',
  prompt: 'O que é um LLM?',
  options: [
    { id: 'opt-0', text: 'Um modelo de linguagem de grande escala' },
    { id: 'opt-1', text: 'Um banco de dados relacional' },
  ],
  correctOptionId: 'opt-0',
  justification: 'LLM significa large language model.',
}

describe('QuestionPanel', () => {
  it('mostra "Próxima questão não respondida" habilitado e chama onAdvance ao clicar, quando há pendências', async () => {
    const user = userEvent.setup()
    const onAdvance = vi.fn()
    const onViewResult = vi.fn()

    render(
      <QuestionPanel
        question={question}
        onSelect={vi.fn()}
        hasNextUnanswered
        onAdvance={onAdvance}
        onViewResult={onViewResult}
      />,
    )

    const button = screen.getByRole('button', { name: 'Próxima questão não respondida >' })
    expect(button).toBeEnabled()

    await user.click(button)
    expect(onAdvance).toHaveBeenCalledTimes(1)
    expect(onViewResult).not.toHaveBeenCalled()
  })

  it('mostra "Ver resultado" habilitado e chama onViewResult ao clicar, quando não há mais pendências', async () => {
    const user = userEvent.setup()
    const onAdvance = vi.fn()
    const onViewResult = vi.fn()

    render(
      <QuestionPanel
        question={question}
        selectedOptionId="opt-0"
        onSelect={vi.fn()}
        hasNextUnanswered={false}
        onAdvance={onAdvance}
        onViewResult={onViewResult}
      />,
    )

    const button = screen.getByRole('button', { name: 'Ver resultado' })
    expect(button).toBeEnabled()

    await user.click(button)
    expect(onViewResult).toHaveBeenCalledTimes(1)
    expect(onAdvance).not.toHaveBeenCalled()
  })
})
