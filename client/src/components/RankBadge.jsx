import { cn } from '@/lib/utils'

/** The player's tag, e.g. "E-Rank Hunter", tinted with the rank's colour. */
export function RankBadge({ rank, title, color, className, size = 'md' }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-2 rounded-full border font-display font-bold tracking-[0.18em] uppercase',
        size === 'lg' ? 'px-4 py-1.5 text-sm' : 'px-3 py-1 text-xs',
        className,
      )}
      style={{
        color,
        borderColor: `color-mix(in oklch, ${color} 45%, transparent)`,
        background: `color-mix(in oklch, ${color} 10%, transparent)`,
        boxShadow: `0 0 18px color-mix(in oklch, ${color} 25%, transparent)`,
      }}
    >
      <span
        className="grid size-5 place-items-center rounded-full text-[11px] text-background"
        style={{ background: color }}
        aria-hidden
      >
        {rank}
      </span>
      {title}
    </span>
  )
}
