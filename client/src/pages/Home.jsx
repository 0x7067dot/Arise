import { useState } from 'react'
import { Pencil } from 'lucide-react'
import { toast } from 'sonner'
import { usePlayer } from '@/context/PlayerContext'
import { RankBadge } from '@/components/RankBadge'
import { XpBar } from '@/components/XpBar'
import { ErrorState } from '@/components/ErrorState'
import { Skeleton } from '@/components/ui/skeleton'

export default function Home() {
  const { player, error, refresh } = usePlayer()

  if (error && !player) {
    return (
      <div className="flex flex-1 items-center justify-center p-6">
        <ErrorState error={error} onRetry={refresh} />
      </div>
    )
  }

  return (
    <section className="flex flex-1 flex-col items-center justify-center px-6 pb-24 text-center">
      {!player ? (
        <div className="flex flex-col items-center gap-4">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-40 w-40 rounded-full" />
          <Skeleton className="h-8 w-48 rounded-full" />
        </div>
      ) : (
        <>
          <p className="animate-rise-in font-display text-sm font-bold tracking-[0.6em] text-primary/70 uppercase">
            Level
          </p>

          <div className="relative my-2 animate-rise-in [animation-delay:100ms]">
            {/* Aura */}
            <div
              aria-hidden
              className="absolute top-1/2 left-1/2 -z-10 -mt-28 -ml-28 size-56 animate-pulse-glow rounded-full bg-primary/25 blur-3xl sm:-mt-36 sm:-ml-36 sm:size-72"
            />
            <h1 className="font-display text-[9rem] leading-none font-bold tracking-tight text-glow sm:text-[12rem]">
              {player.level}
            </h1>
          </div>

          <PlayerName name={player.name} />

          <div className="mt-4 animate-rise-in [animation-delay:300ms]">
            <RankBadge rank={player.rank} title={player.rankTitle} color={player.rankColor} size="lg" />
          </div>

          <div className="mt-10 w-full max-w-xs animate-rise-in [animation-delay:400ms]">
            <XpBar value={player.progress} thin />
            <p className="mt-2 font-display text-xs tracking-[0.2em] text-muted-foreground uppercase">
              {player.xpIntoLevel} / {player.xpForNext} XP
            </p>
          </div>
        </>
      )}
    </section>
  )
}

function PlayerName({ name }) {
  const { rename } = usePlayer()
  const [editing, setEditing] = useState(false)
  const [value, setValue] = useState(name)

  const save = async () => {
    setEditing(false)
    const next = value.trim()
    if (!next || next === name) return setValue(name)
    try {
      await rename(next)
    } catch (err) {
      toast.error(err.message)
      setValue(name)
    }
  }

  if (editing) {
    return (
      <input
        autoFocus
        value={value}
        maxLength={40}
        onChange={(e) => setValue(e.target.value)}
        onBlur={save}
        onKeyDown={(e) => {
          if (e.key === 'Enter') e.currentTarget.blur()
          if (e.key === 'Escape') { setValue(name); setEditing(false) }
        }}
        className="animate-rise-in border-b border-primary/50 bg-transparent text-center font-display text-2xl font-bold tracking-widest uppercase outline-none"
        aria-label="Hunter name"
      />
    )
  }

  return (
    <button
      type="button"
      onClick={() => { setValue(name); setEditing(true) }}
      className="group relative inline-flex animate-rise-in items-center font-display text-2xl font-bold tracking-widest uppercase [animation-delay:200ms]"
      title="Rename"
    >
      {name}
      <Pencil className="absolute top-1/2 -right-6 size-3.5 -translate-y-1/2 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
    </button>
  )
}
