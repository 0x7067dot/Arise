import { Link, Outlet, useLocation } from 'react-router-dom'
import { NavMenu } from '@/components/NavMenu'
import { LevelUpDialog } from '@/components/LevelUpDialog'
import { usePlayer } from '@/context/PlayerContext'

export function Layout() {
  const { player } = usePlayer()
  const { pathname } = useLocation()
  const isHome = pathname === '/'

  return (
    <div className="system-grid relative flex min-h-dvh flex-col">
      <header className="sticky top-0 z-40 flex items-center justify-between px-4 py-3 sm:px-6">
        <NavMenu />
        <Link
          to="/"
          className="font-display text-lg font-bold tracking-[0.5em] text-primary/90 uppercase transition hover:text-glow"
        >
          Arise
        </Link>
        {/* Small level chip on inner pages; the home page shows the full display */}
        <div className="flex w-11 justify-end">
          {!isHome && player && (
            <Link
              to="/"
              className="rounded-md border border-primary/30 px-2 py-1 font-display text-xs font-bold whitespace-nowrap text-primary"
              title="Back to status"
            >
              LV {player.level}
            </Link>
          )}
        </div>
      </header>

      <main className="relative flex flex-1 flex-col">
        <Outlet />
      </main>

      <LevelUpDialog />
    </div>
  )
}
