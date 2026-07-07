import { Skeleton } from '@/components/ui/skeleton'

/** Placeholder de carregamento para a grade de 6 temas, enquanto o banco de questões carrega. */
export function QuestionBankLoadingSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-hidden>
      {Array.from({ length: 6 }, (_, index) => (
        <Skeleton key={index} className="h-24 w-full rounded-lg" />
      ))}
    </div>
  )
}
