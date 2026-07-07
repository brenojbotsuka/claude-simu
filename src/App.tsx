import { QueryClientProvider } from '@tanstack/react-query'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { queryClient } from '@/lib/queryClient'
import { AppShell } from '@/app/AppShell'
import { ExamHistoryPage } from '@/features/exam-history/ExamHistoryPage'
import { ExamReportPage } from '@/features/exam-report/ExamReportPage'
import { ExamSessionPage } from '@/features/exam-session/ExamSessionPage'
import { HomePage } from '@/features/home/HomePage'
import { QuestionBankOverviewPage } from '@/features/question-bank/QuestionBankOverviewPage'
import { QuestionBankDomainDetailPage } from '@/features/question-bank/QuestionBankDomainDetailPage'

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route element={<AppShell />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/banco-de-questoes" element={<QuestionBankOverviewPage />} />
            <Route path="/banco-de-questoes/:domain" element={<QuestionBankDomainDetailPage />} />
            <Route path="/prova/:sessionId" element={<ExamSessionPage />} />
            <Route path="/relatorio/:resultId" element={<ExamReportPage />} />
            <Route path="/historico" element={<ExamHistoryPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  )
}

export default App
