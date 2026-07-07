import { useId } from 'react'
import { NavLink } from 'react-router-dom'
import { cn } from '@/lib/utils'

const FUNCTIONAL_ITEMS = [
  { label: 'Início', to: '/' },
  { label: 'Banco de Questões', to: '/banco-de-questoes' },
]

export interface SidebarNavProps {
  /** Chamado ao ativar um item funcional — usado para fechar o menu mobile após navegar. */
  onNavigate?: () => void
}

function DisabledNavItem({ label }: { label: string }) {
  const descriptionId = useId()

  return (
    <li>
      <span
        aria-disabled="true"
        aria-describedby={descriptionId}
        tabIndex={-1}
        className="block cursor-not-allowed rounded-lg px-3 py-2 font-medium text-muted-foreground"
      >
        {label}
      </span>
      <span id={descriptionId} className="sr-only">
        Em breve
      </span>
    </li>
  )
}

/** Navegação principal do app: Início e Banco de Questões são funcionais; os demais são placeholders. */
export function SidebarNav({ onNavigate }: SidebarNavProps) {
  return (
    <nav aria-label="Navegação principal" className="flex h-full flex-col justify-between p-4">
      <ul className="flex flex-col gap-1">
        {FUNCTIONAL_ITEMS.map((item) => (
          <li key={item.to}>
            <NavLink
              to={item.to}
              end={item.to === '/'}
              onClick={onNavigate}
              className={({ isActive }) =>
                cn(
                  'block rounded-lg px-3 py-2 font-medium',
                  isActive
                    ? 'bg-secondary text-secondary-foreground'
                    : 'hover:bg-accent hover:text-accent-foreground',
                )
              }
            >
              {item.label}
            </NavLink>
          </li>
        ))}
        <DisabledNavItem label="Histórico" />
      </ul>

      <ul>
        <DisabledNavItem label="Configurações" />
      </ul>
    </nav>
  )
}
