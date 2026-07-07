/**
 * Identificador de um tema (domínio). Corresponde ao valor bruto do campo
 * `dominio` no JSON de questões — os 6 temas do app são derivados dos
 * valores distintos desse campo, não de uma lista externa.
 */
export type ThemeId = string

/** Uma alternativa de resposta de uma questão. */
export interface Option {
  id: string
  text: string
}

/** Uma questão normalizada do banco, pronta para uso pelo domínio e pela UI. */
export interface Question {
  id: string
  theme: ThemeId
  prompt: string
  options: Option[]
  /** Id da opção correta — permite embaralhar `options` na exibição sem quebrar a correção. */
  correctOptionId: string
  justification: string
  /**
   * Domínio de origem real da questão, presente **apenas** em cópias dentro
   * de uma `ExamSession` quando a questão foi emprestada de outro domínio
   * para completar uma seção com menos de {@link QUESTIONS_PER_THEME}
   * questões próprias. `theme` continua sendo o domínio de exibição (a
   * seção onde a questão aparece); `sourceTheme` é o domínio doador.
   * Ausente/`undefined` para questões próprias do domínio da seção, e nunca
   * preenchido pelo banco de questões (`QuestionBankRepository.getQuestions()`).
   */
  sourceTheme?: ThemeId
}

/** Resumo de um tema: quantas questões tem no banco e se pode ser selecionado (>= 15). */
export interface ThemeSummary {
  theme: ThemeId
  questionCount: number
  selectable: boolean
}

/** Configuração escolhida pelo usuário para gerar um simulado. */
export interface ExamConfig {
  themeIds: ThemeId[]
  questionsPerTheme: number
  durationMs: number
}

export type ExamSessionStatus = 'in_progress' | 'submitted' | 'expired'

/** Uma prova em andamento (ou finalizada), com o cronômetro guardado como deadline absoluto. */
export interface ExamSession {
  id: string
  config: ExamConfig
  questions: Question[]
  /** Respostas do usuário: id da questão -> id da opção escolhida. */
  answers: Record<string, string>
  status: ExamSessionStatus
  startedAt: string
  /** Timestamp absoluto (ISO) de expiração — nunca "tempo restante". */
  deadline: string
  /** Id da questão em exibição — permite restaurar a tela exatamente de onde parou após reload. */
  currentQuestionId: string
  /** Ids das questões já vistas, respondidas ou não — usado para o painel de progresso. */
  visitedQuestionIds: string[]
}

/** Pontuação de um tema dentro do resultado final. */
export interface ThemeScore {
  theme: ThemeId
  correct: number
  total: number
}

/** Como uma `ExamSession` foi encerrada: finalização manual ou expiração do cronômetro. */
export type ExamEndReason = 'submitted' | 'expired'

/** Snapshot congelado de uma questão respondida incorretamente — nunca depende do banco de questões atual. */
export interface IncorrectQuestionRecord {
  questionId: string
  theme: ThemeId
  /** Número sequencial de exibição durante a prova (1-based), preservando a ordem original. */
  order: number
  prompt: string
  chosenOptionText: string
  correctOptionText: string
  justification: string
}

/** Resultado consolidado de um simulado finalizado (enviado ou expirado). */
export interface ExamResult {
  id: string
  sessionId: string
  completedAt: string
  totalCorrect: number
  totalQuestions: number
  passed: boolean
  themeScores: ThemeScore[]
  durationMs: number
  /** Como a sessão foi encerrada — distingue finalização manual de expiração do cronômetro. */
  endReason: ExamEndReason
  /** Snapshot das questões incorretas, agrupável por `theme`, na ordem original de exibição. */
  incorrectQuestions: IncorrectQuestionRecord[]
}
