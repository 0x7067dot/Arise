import { useCallback, useEffect, useState } from 'react'
import { Check, Lock } from 'lucide-react'
import { api } from '@/lib/api'
import { usePlayer } from '@/context/PlayerContext'
import { PageHeader } from '@/components/PageHeader'
import { ErrorState } from '@/components/ErrorState'
import { XpBar } from '@/components/XpBar'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'

export default function Roadmap() {
  const { player } = usePlayer()
  const [data, setData] = useState(null)
  const [error, setError] = useState(null)

  const load = useCallback(async () => {
    try {
      setData(await api.getRoadmap())
      setError(null)
    } catch (err) {
      setError(err)
    }
  }, [])

  // Refetch whenever the player's XP changes
  useEffect(() => {
    load()
  }, [load, player?.totalXp])

  return (
    <div className="mx-auto w-full max-w-2xl px-4 pb-16 sm:px-6">
      <PageHeader eyebrow="The Path" title="Roadmap" description="Clear quests, earn XP, and climb from E-Rank to National Level." />

      <div className="system-panel mb-8 animate-rise-in p-5 text-sm text-muted-foreground [animation-delay:60ms]">
        <p>
          Reaching the next level costs <span className="font-medium text-foreground">100 × your current level</span> XP —
          level 1 → 2 takes 100 XP, level 10 → 11 takes 1,000 XP. Daily quests reset each day; special quests are one-off.
        </p>
      </div>

      {error ? (
        <ErrorState error={error} onRetry={load} />
      ) : !data ? (
        <div className="flex flex-col gap-4">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-24 rounded-lg" />)}</div>
      ) : (
        <ol className="relative flex flex-col gap-4">
          {/* Spine */}
          <span aria-hidden className="absolute top-6 bottom-6 left-6 w-px bg-gradient-to-b from-primary/60 via-primary/20 to-transparent" />
          {data.ranks.map((r, i) => (
            <RankNode key={r.rank} rank={r} current={data.current} index={i} />
          ))}
        </ol>
      )}
    </div>
  )
}

function RankNode({ rank: r, current, index }) {
  const span = r.maxLevel ? r.maxLevel - r.minLevel + 1 : null
  const rankProgress = r.current && span ? (current.level - r.minLevel + current.progress) / span : 0

  return (
    <li className="relative flex animate-rise-in gap-4" style={{ animationDelay: `${120 + index * 70}ms` }}>
      <span
        className={cn(
          'relative z-10 grid size-12 shrink-0 place-items-center rounded-full border-2 font-display text-xl font-bold',
          !r.unlocked && 'border-border bg-background text-muted-foreground',
        )}
        style={
          r.unlocked
            ? { borderColor: r.color, color: r.color, background: 'var(--background)', boxShadow: r.current ? `0 0 24px ${r.color}` : undefined }
            : undefined
        }
      >
        {r.rank}
      </span>

      <div className={cn('system-panel flex-1 p-4', !r.unlocked && 'opacity-60', r.current && 'border-primary/60')}>
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold uppercase" style={r.unlocked ? { color: r.color } : undefined}>
              {r.title}
            </h2>
            <p className="text-xs text-muted-foreground">
              {r.maxLevel ? `Levels ${r.minLevel}–${r.maxLevel}` : `Level ${r.minLevel}+`} · {r.xpRequired.toLocaleString()} total XP
            </p>
          </div>
          {r.current ? (
            <span className="rounded-full bg-primary/15 px-2.5 py-0.5 font-display text-xs font-bold tracking-widest text-primary uppercase">
              You are here
            </span>
          ) : r.unlocked ? (
            <Check className="size-4 text-primary" aria-label="Unlocked" />
          ) : (
            <Lock className="size-4 text-muted-foreground" aria-label="Locked" />
          )}
        </div>

        {r.current && (
          <div className="mt-4">
            {span ? (
              <>
                <XpBar value={rankProgress} thin />
                <p className="mt-1.5 text-xs text-muted-foreground">
                  Level {current.level} · {r.maxLevel + 1 - current.level} {r.maxLevel + 1 - current.level === 1 ? 'level' : 'levels'} until{' '}
                  {current.nextRank?.title}
                </p>
              </>
            ) : (
              <p className="text-xs text-muted-foreground">The highest rank. There is nothing left above you.</p>
            )}
          </div>
        )}
      </div>
    </li>
  )
}
