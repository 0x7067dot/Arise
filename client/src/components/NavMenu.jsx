import { useEffect, useRef, useState } from 'react'
import { NavLink } from 'react-router-dom'
import { History, Map, ShieldHalf, SquarePlus } from 'lucide-react'
import { MenuButton } from '@/components/MenuButton'
import { cn } from '@/lib/utils'

const ITEMS = [
  { to: '/quests', label: 'Add a Task', hint: 'Create & clear quests', icon: SquarePlus },
  { to: '/history', label: 'History', hint: 'Every quest you cleared', icon: History },
  { to: '/roadmap', label: 'Roadmap', hint: 'The path from E to S', icon: Map },
]

export function NavMenu() {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  // Close on outside click or Escape
  useEffect(() => {
    if (!open) return
    const onPointer = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false)
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('pointerdown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div ref={ref} className="relative">
      <MenuButton open={open} onClick={() => setOpen((o) => !o)} aria-controls="main-menu" />

      <nav
        id="main-menu"
        inert={!open}
        // Close after picking a destination
        onClick={(e) => e.target.closest('a') && setOpen(false)}
        className={cn(
          'system-panel absolute left-0 top-full z-50 mt-2 w-72 origin-top-left overflow-hidden p-2',
          'transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]',
          open ? 'visible translate-y-0 scale-100 opacity-100' : 'invisible -translate-y-2 scale-95 opacity-0',
        )}
      >
        <p className="px-3 pt-2 pb-1 font-display text-[11px] font-bold tracking-[0.3em] text-primary/70 uppercase">
          [ System Menu ]
        </p>
        <ul className="flex flex-col gap-0.5">
          {ITEMS.map(({ to, label, hint, icon: Icon }, i) => (
            <li
              key={to}
              className={cn(
                'transition-all duration-300 ease-out',
                open ? 'translate-x-0 opacity-100' : '-translate-x-3 opacity-0',
              )}
              style={{ transitionDelay: open ? `${60 + i * 50}ms` : '0ms' }}
            >
              <MenuLink to={to} icon={Icon} label={label} hint={hint} />
            </li>
          ))}
        </ul>

        <div
          className={cn('mt-1 border-t border-border/60 pt-1 transition-opacity duration-300', open ? 'opacity-100' : 'opacity-0')}
          style={{ transitionDelay: open ? '220ms' : '0ms' }}
        >
          <MenuLink to="/admin" icon={ShieldHalf} label="Admin Board" hint="Set daily quest rewards" subtle />
        </div>
      </nav>
    </div>
  )
}

function MenuLink({ to, icon: Icon, label, hint, subtle }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        cn(
          'group flex items-center gap-3 rounded-md px-3 py-2.5 transition-colors',
          'hover:bg-primary/10 focus-visible:bg-primary/10 focus-visible:outline-none',
          isActive && 'bg-primary/15',
        )
      }
    >
      <span
        className={cn(
          'grid size-9 place-items-center rounded-md border border-primary/25 bg-primary/5 text-primary',
          'transition-all group-hover:border-primary/60 group-hover:shadow-[0_0_14px_var(--glow)]',
          subtle && 'text-muted-foreground group-hover:text-primary',
        )}
      >
        <Icon className="size-4" />
      </span>
      <span className="flex flex-col leading-tight">
        <span className={cn('font-display text-base font-bold tracking-wide', subtle && 'text-sm text-muted-foreground')}>
          {label}
        </span>
        <span className="text-xs text-muted-foreground">{hint}</span>
      </span>
    </NavLink>
  )
}
