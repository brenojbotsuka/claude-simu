import type { Question } from '@/domain/types'
import { normalizeQuestion, type RawQuestion } from '@/repositories/JsonQuestionBankRepository'

/** Temas com questões suficientes (>= 15) para serem selecionáveis sem padding. */
export const SELECTABLE_THEMES = [
  'Fundamentos de LLMs',
  'Prompt Engineering',
  'Segurança e Alinhamento',
  'API e Ferramentas',
  'Agentes',
]

/** Tema propositalmente com menos de 15 (mas >= 1) questões, para exercitar a nota de complemento/padding. */
export const UNDERSTAFFED_THEME = 'Avaliação e Métricas'

function buildRawQuestions(theme: string, count: number): RawQuestion[] {
  return Array.from({ length: count }, (_, index) => ({
    dominio: theme,
    questao: `[${theme}] Pergunta de exemplo ${index + 1}`,
    alternativas: [
      `Alternativa A da pergunta ${index + 1}`,
      `Alternativa B da pergunta ${index + 1}`,
      `Alternativa C da pergunta ${index + 1}`,
      `Alternativa D da pergunta ${index + 1}`,
    ],
    resposta_correta: index % 4,
    justificativa: `Justificativa de exemplo para a pergunta ${index + 1} de ${theme}.`,
  }))
}

/** Fixture bruta (formato de uma questão do contrato JSON) — usada aqui para gerar `mockQuestions`. */
export const rawQuestionsFixture: RawQuestion[] = [
  ...SELECTABLE_THEMES.flatMap((theme) => buildRawQuestions(theme, 15)),
  ...buildRawQuestions(UNDERSTAFFED_THEME, 8),
]

/** Mesma fixture já normalizada para o domínio, pronta para testes e Storybook. */
export const mockQuestions: Question[] = rawQuestionsFixture.map(normalizeQuestion)
