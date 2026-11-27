import { cn } from '@/lib/utils'

/** Three lines that morph into an X when open. */
export function MenuButton({ open, onClick, ...props }) {
  const line = 'absolute left-0 h-[2px] w-full rounded-full bg-current transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]'
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={open ? 'Close menu' : 'Open menu'}
      aria-expanded={open}
      className={cn(
        'group relative grid size-11 place-items-center rounded-lg text-foreground/80 transition-colors',
        'hover:bg-primary/10 hover:text-primary focus-visible:outline-2 focus-visible:outline-ring',
        open && 'text-primary',
      )}
      {...props}
    >
      <span className="relative block h-3.5 w-5">
        <span className={cn(line, 'top-0', open && 'top-1/2 -translate-y-1/2 rotate-45')} />
        <span className={cn(line, 'top-1/2 -translate-y-1/2', open && 'scale-x-0 opacity-0')} />
        <span className={cn(line, 'bottom-0', open && 'bottom-1/2 translate-y-1/2 -rotate-45')} />
      </span>
    </button>
  )
}
