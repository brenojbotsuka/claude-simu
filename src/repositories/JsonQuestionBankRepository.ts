import { z } from 'zod'
import type { Option, Question } from '@/domain/types'
import type { QuestionBankRepository } from './QuestionBankRepository'

/**
 * Contrato do JSON de questões (docs/decisoes-do-projeto.md §9): cada
 * questão traz `dominio`, `questao`, `alternativas`, `resposta_correta`
 * (índice base 0) e `justificativa`. `resposta_correta` precisa apontar
 * para uma alternativa existente.
 */
const RawQuestionSchema = z
  .object({
    dominio: z.string().min(1),
    questao: z.string().min(1),
    alternativas: z.array(z.string().min(1)).min(2),
    resposta_correta: z.number().int(),
    justificativa: z.string(),
  })
  .refine((q) => q.resposta_correta >= 0 && q.resposta_correta < q.alternativas.length, {
    message: 'resposta_correta deve ser um índice válido dentro de alternativas',
    path: ['resposta_correta'],
  })

/**
 * O arquivo real de questões é um objeto com metadado (`total_questoes`) e a
 * lista propriamente dita (`questoes`) — não uma lista solta no nível raiz.
 * `total_questoes` deve bater com a quantidade real de itens em `questoes`.
 */
const RawQuestionBankSchema = z
  .object({
    total_questoes: z.number().int().nonnegative(),
    questoes: z.array(RawQuestionSchema),
  })
  .refine((data) => data.total_questoes === data.questoes.length, {
    message: 'total_questoes não corresponde à quantidade de itens em questoes',
    path: ['total_questoes'],
  })

export type RawQuestion = z.infer<typeof RawQuestionSchema>

/** Converte uma questão bruta (contrato JSON) para o formato normalizado do domínio. */
export function normalizeQuestion(raw: RawQuestion, index: number): Question {
  const options: Option[] = raw.alternativas.map((text, optionIndex) => ({
    id: `opt-${optionIndex}`,
    text,
  }))

  return {
    id: `q-${index}`,
    theme: raw.dominio,
    prompt: raw.questao,
    options,
    correctOptionId: `opt-${raw.resposta_correta}`,
    justification: raw.justificativa,
  }
}

/**
 * Implementação de {@link QuestionBankRepository} que carrega e valida um
 * JSON local. Quem fornece os dados brutos (fetch, import estático, etc.)
 * é injetado via `loadRawData`, então esta classe não sabe de onde o JSON
 * vem — só que ele precisa satisfazer o contrato de questões.
 */
export class JsonQuestionBankRepository implements QuestionBankRepository {
  private readonly loadRawData: () => Promise<unknown>

  constructor(loadRawData: () => Promise<unknown>) {
    this.loadRawData = loadRawData
  }

  async getQuestions(): Promise<Question[]> {
    const raw = await this.loadRawData()
    const parsed = RawQuestionBankSchema.parse(raw)
    return parsed.questoes.map(normalizeQuestion)
  }
}
