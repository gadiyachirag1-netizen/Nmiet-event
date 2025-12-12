import { Link, NavLink, Outlet } from 'react-router-dom'

import { Button } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { useUiStore } from '@/store/useUiStore'

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  `block rounded px-3 py-2 text-sm ${isActive ? 'bg-slate-900 text-white' : 'text-slate-700 hover:bg-slate-100'}`

export const AppLayout = () => {
  const { sidebarOpen, toggleSidebar, setSidebarOpen } = useUiStore()

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <Container className="flex h-14 items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Button
              variant="secondary"
              className="md:hidden"
              onClick={toggleSidebar}
              aria-label="Toggle navigation"
            >
              Menu
            </Button>
            <Link to="/" className="text-sm font-semibold">
              Nmiet Event
            </Link>
          </div>

          <div className="hidden items-center gap-2 md:flex">
            <NavLink to="/" className={navLinkClass} end>
              Home
            </NavLink>
            <NavLink to="/about" className={navLinkClass}>
              About
            </NavLink>
          </div>
        </Container>
      </header>

      <div className="md:flex">
        <aside
          className={
            sidebarOpen
              ? 'fixed inset-0 z-40 w-72 border-r border-slate-200 bg-white p-4 md:static md:block'
              : 'hidden w-72 border-r border-slate-200 bg-white p-4 md:block'
          }
          role="navigation"
          aria-label="Sidebar"
        >
          <div className="flex items-center justify-between md:hidden">
            <div className="text-sm font-semibold">Navigation</div>
            <Button variant="secondary" onClick={() => setSidebarOpen(false)}>
              Close
            </Button>
          </div>

          <nav className="mt-4 space-y-1">
            <NavLink to="/" className={navLinkClass} end onClick={() => setSidebarOpen(false)}>
              Home
            </NavLink>
            <NavLink to="/about" className={navLinkClass} onClick={() => setSidebarOpen(false)}>
              About
            </NavLink>
          </nav>
        </aside>

        <main className="flex-1 p-4 md:p-8">
          <Container>
            <Outlet />
          </Container>
        </main>
      </div>
    </div>
  )
}
