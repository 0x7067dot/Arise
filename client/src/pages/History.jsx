import { useCallback, useEffect, useState } from 'react'
import { ArrowUp, Flame, Sparkles, Sun, Trophy } from 'lucide-react'
import { api } from '@/lib/api'
import { usePlayer } from '@/context/PlayerContext'
import { PageHeader } from '@/components/PageHeader'
import { XpChart } from '@/components/XpChart'
import { ErrorState } from '@/components/ErrorState'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'

const PAGE_SIZE = 20

function groupByDate(items) {
  const groups = []
  for (const item of items) {
    const last = groups.at(-1)
    if (last?.date === item.dateKey) last.items.push(item)
    else groups.push({ date: item.dateKey, items: [item] })
  }
  return groups
}

const dayLabel = (key) => {
  const today = new Date().toLocaleDateString('en-CA')
  const yesterday = new Date(Date.now() - 864e5).toLocaleDateString('en-CA')
  if (key === today) return 'Today'
  if (key === yesterday) return 'Yesterday'
  return new Date(`${key}T00:00:00`).toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })
}

export default function History() {
  const { player } = usePlayer()
  const [type, setType] = useState('all')
  const [items, setItems] = useState(null)
  const [meta, setMeta] = useState({ page: 1, totalPages: 1 })
  const [summary, setSummary] = useState(null)
  const [error, setError] = useState(null)
  const [loadingMore, setLoadingMore] = useState(false)

  const load = useCallback(async (page = 1) => {
    try {
      const res = await api.getHistory({ page, limit: PAGE_SIZE, type: type === 'all' ? undefined : type })
      setItems((prev) => (page === 1 ? res.items : [...(prev || []), ...res.items]))
      setMeta({ page: res.page, totalPages: res.totalPages })
      setError(null)
    } catch (err) {
      setError(err)
    }
  }, [type])

  useEffect(() => {
    setItems(null)
    load(1)
  }, [load])

  useEffect(() => {
    api.getHistorySummary(14).then(setSummary).catch(() => setSummary([]))
  }, [])

  const loadMore = async () => {
    setLoadingMore(true)
    await load(meta.page + 1)
    setLoadingMore(false)
  }

  return (
    <div className="mx-auto w-full max-w-3xl px-4 pb-16 sm:px-6">
      <PageHeader eyebrow="Records" title="History" description="Every quest you have cleared." />

      {player && (
        <div className="mb-6 grid animate-rise-in grid-cols-3 gap-3 [animation-delay:60ms]">
          <Stat icon={Trophy} label="Quests cleared" value={player.questsCleared} />
          <Stat icon={Flame} label="Day streak" value={player.streak} />
          <Stat icon={ArrowUp} label="XP today" value={player.today.xp} />
        </div>
      )}

      <div className="mb-8 animate-rise-in [animation-delay:120ms]">
        {summary ? <XpChart rows={summary} /> : <Skeleton className="h-52 rounded-lg" />}
      </div>

      <Tabs value={type} onValueChange={setType} className="mb-4">
        <TabsList>
          {['all', 'daily', 'special'].map((t) => (
            <TabsTrigger key={t} value={t} className="font-display tracking-widest uppercase">{t}</TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {error ? (
        <ErrorState error={error} onRetry={() => load(1)} />
      ) : !items ? (
        <div className="flex flex-col gap-2">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-14 rounded-lg" />)}</div>
      ) : !items.length ? (
        <p className="system-panel p-6 text-center text-sm text-muted-foreground">No quests cleared yet. Your legend starts today.</p>
      ) : (
        <div className="flex flex-col gap-6">
          {groupByDate(items).map((group) => (
            <section key={group.date}>
              <h2 className="mb-2 flex items-center justify-between font-display text-sm font-bold tracking-[0.2em] text-muted-foreground uppercase">
                <span>{dayLabel(group.date)}</span>
                <span className="text-primary">+{group.items.reduce((s, i) => s + i.points, 0)} XP</span>
              </h2>
              <ul className="system-panel divide-y divide-border/60">
                {group.items.map((item) => <HistoryRow key={item._id} item={item} />)}
              </ul>
            </section>
          ))}
          {meta.page < meta.totalPages && (
            <Button variant="outline" onClick={loadMore} disabled={loadingMore} className="self-center">
              {loadingMore ? 'Loading…' : 'Load more'}
            </Button>
          )}
        </div>
      )}
    </div>
  )
}

function Stat({ icon: Icon, label, value }) {
  return (
    <div className="system-panel flex flex-col gap-1 p-4">
      <Icon className="size-4 text-primary" />
      <span className="font-display text-3xl leading-none font-bold">{value}</span>
      <span className="text-xs text-muted-foreground">{label}</span>
    </div>
  )
}

function HistoryRow({ item }) {
  const Icon = item.type === 'daily' ? Sun : Sparkles
  const time = new Date(item.createdAt).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })
  return (
    <li className="flex items-center gap-3 px-4 py-3">
      <Icon className="size-4 shrink-0 text-primary/80" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm">{item.title}</p>
        <p className="text-xs text-muted-foreground capitalize">
          {item.type} · {time}
          {item.levelAfter > item.levelBefore && (
            <span className="ml-2 font-medium text-primary normal-case">Level up → {item.levelAfter}</span>
          )}
        </p>
      </div>
      <span className="font-display font-bold text-primary">+{item.points}</span>
    </li>
  )
}
