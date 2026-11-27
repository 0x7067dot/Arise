import { cn } from '@/lib/utils'

/** Glowing XP bar. `value` is 0–1. */
export function XpBar({ value = 0, className, thin }) {
  const pct = Math.max(0, Math.min(1, value)) * 100
  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(pct)}
      className={cn('relative w-full overflow-hidden rounded-full bg-primary/10 ring-1 ring-primary/20', thin ? 'h-1.5' : 'h-2.5', className)}
    >
      <div
        className="relative h-full rounded-full bg-gradient-to-r from-sky-500 via-primary to-indigo-400 shadow-[0_0_12px_var(--glow)] transition-[width] duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)]"
        style={{ width: `${pct}%` }}
      >
        <div className="absolute inset-0 animate-shimmer bg-gradient-to-r from-transparent via-white/35 to-transparent" />
      </div>
    </div>
  )
}
