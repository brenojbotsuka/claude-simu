import { Bell, Menu, Search } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

export interface TopBarProps {
  onToggleMobileNav: () => void
  /** Quando `false`, oculta o botão de abrir a navegação mobile — usado em telas sem navegação global, como a prova. */
  showNavToggle?: boolean
}

/**
 * Barra superior do app. Busca, notificações e perfil são apenas visuais
 * nesta feature (desabilitados) — fora do escopo de `carregar-questoes`. O
 * brand é um link para o Início, servindo de saída universal mesmo em telas
 * sem navegação global (ex. a prova).
 */
export function TopBar({ onToggleMobileNav, showNavToggle = true }: TopBarProps) {
  return (
    <header className="flex items-center gap-4 border-b-2 border-foreground bg-card px-4 py-3">
      {showNavToggle && (
        <Button
          variant="ghost"
          size="icon"
          className="lg:hidden"
          onClick={onToggleMobileNav}
          aria-label="Abrir menu de navegação"
        >
          <Menu className="size-5" aria-hidden />
        </Button>
      )}

      <Link to="/" className="font-mono text-sm font-bold tracking-wide uppercase hover:underline">
        Simulados
      </Link>

      <div className="relative ml-4 hidden max-w-md flex-1 sm:block">
        <Search
          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden
        />
        <Input
          type="search"
          placeholder="Buscar temas, questões ou simulados..."
          disabled
          aria-label="Buscar (em breve)"
          className="pl-9"
        />
      </div>

      <div className="ml-auto flex items-center gap-3">
        <Button variant="ghost" size="icon" disabled aria-label="Notificações (em breve)">
          <Bell className="size-5" aria-hidden />
        </Button>
        <span className="font-mono text-sm text-muted-foreground">Ana Prado</span>
      </div>
    </header>
  )
}
