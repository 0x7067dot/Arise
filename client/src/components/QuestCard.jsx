import { useState } from 'react'
import { Check, Loader2, Sparkles, Sun, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export function QuestCard({ task, onComplete, onDelete }) {
  const [busy, setBusy] = useState(false)
  const done = task.type === 'daily' && task.completedToday
  const Icon = task.type === 'daily' ? Sun : Sparkles

  const run = async (fn) => {
    setBusy(true)
    try {
      await fn()
    } finally {
      setBusy(false)
    }
  }

  return (
    <li
      className={cn(
        'system-panel group flex items-center gap-4 p-4 transition-all duration-300',
        done ? 'opacity-55' : 'hover:border-primary/60 hover:shadow-[0_0_28px_oklch(0.72_0.16_240/20%)]',
      )}
    >
      <span className="grid size-10 shrink-0 place-items-center rounded-md border border-primary/25 bg-primary/5 text-primary">
        <Icon className="size-4" />
      </span>

      <div className="min-w-0 flex-1">
        <p className={cn('truncate font-medium', done && 'line-through decoration-primary/60')}>{task.title}</p>
        {task.description && <p className="truncate text-xs text-muted-foreground">{task.description}</p>}
      </div>

      <span className="shrink-0 font-display text-lg font-bold text-primary">+{task.points}</span>

      <div className="flex shrink-0 items-center gap-1">
        {onDelete && (
          <Button
            variant="ghost"
            size="icon-sm"
            disabled={busy}
            onClick={() => run(onDelete)}
            aria-label={`Abandon ${task.title}`}
            className="text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100 hover:text-destructive"
          >
            <Trash2 />
          </Button>
        )}
        {done ? (
          <span className="inline-flex h-8 items-center gap-1 rounded-md px-3 font-display text-xs font-bold tracking-widest text-primary uppercase">
            <Check className="size-4" /> Cleared
          </span>
        ) : (
          <Button size="sm" disabled={busy} onClick={() => run(onComplete)} className="font-display tracking-widest uppercase">
            {busy ? <Loader2 className="animate-spin" /> : 'Clear'}
          </Button>
        )}
      </div>
    </li>
  )
}
