import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { formatPercentage } from '@/lib/format'
import type { ThemeScore } from '@/domain/types'

export interface ThemeScoreTableProps {
  themeScores: ThemeScore[]
}

/** Tabela de desempenho por domínio: acertos, erros e percentual de cada tema. */
export function ThemeScoreTable({ themeScores }: ThemeScoreTableProps) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Domínio</TableHead>
          <TableHead>Acertos</TableHead>
          <TableHead>Erros</TableHead>
          <TableHead>%</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {themeScores.map((score) => (
          <TableRow key={score.theme}>
            <TableCell>{score.theme}</TableCell>
            <TableCell className="font-mono">{score.correct}</TableCell>
            <TableCell className="font-mono">{score.total - score.correct}</TableCell>
            <TableCell className="font-mono">
              {formatPercentage(score.total > 0 ? score.correct / score.total : 0)}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
