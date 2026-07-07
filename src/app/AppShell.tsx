import { useState } from 'react'
import { Outlet, matchPath, useLocation } from 'react-router-dom'
import { SidebarNav } from './SidebarNav'
import { TopBar } from './TopBar'

/** Rotas onde a navegação global não aparece — o conteúdo da tela ocupa esse espaço. */
const ROUTES_WITHOUT_GLOBAL_NAV = ['/prova/:sessionId']

/**
 * Moldura do app: barra superior + barra lateral ao redor das telas
 * roteadas. Abaixo do breakpoint `lg`, a sidebar vira um menu off-canvas
 * acionado pelo botão hambúrguer da TopBar. Na tela de prova, a navegação
 * global (barra lateral e botão hambúrguer) não aparece — o brand no
 * `TopBar` continua como saída para o Início.
 */
export function AppShell() {
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const location = useLocation()

  const hideGlobalNav = ROUTES_WITHOUT_GLOBAL_NAV.some((pattern) =>
    matchPath(pattern, location.pathname),
  )

  return (
    <div className="flex min-h-screen flex-col">
      <TopBar
        onToggleMobileNav={() => setMobileNavOpen((open) => !open)}
        showNavToggle={!hideGlobalNav}
      />

      <div className="flex flex-1">
        {!hideGlobalNav && (
          <aside className="hidden w-64 shrink-0 border-r-2 border-foreground bg-card lg:block">
            <SidebarNav />
          </aside>
        )}

        {!hideGlobalNav && mobileNavOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <div
              className="absolute inset-0 bg-foreground/40"
              onClick={() => setMobileNavOpen(false)}
              aria-hidden
            />
            <aside className="relative h-full w-64 border-r-2 border-foreground bg-card">
              <SidebarNav onNavigate={() => setMobileNavOpen(false)} />
            </aside>
          </div>
        )}

        <main className="min-w-0 flex-1">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
