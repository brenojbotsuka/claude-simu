import type { Question } from '@/domain/types'

/**
 * Ponto de acesso ao banco de questões. Hoje carrega e valida um JSON local
 * ({@link JsonQuestionBankRepository}); a troca futura pela API Python deve
 * ser só uma nova implementação desta interface, sem tocar a UI.
 */
export interface QuestionBankRepository {
  getQuestions(): Promise<Question[]>
}
