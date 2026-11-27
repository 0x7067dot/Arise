import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Loader2, Plus } from 'lucide-react'
import { toast } from 'sonner'
import { api } from '@/lib/api'
import { usePlayer } from '@/context/PlayerContext'
import { PageHeader } from '@/components/PageHeader'
import { QuestCard } from '@/components/QuestCard'
import { ErrorState } from '@/components/ErrorState'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Skeleton } from '@/components/ui/skeleton'

export default function Quests() {
  const { completeTask } = usePlayer()
  const [tasks, setTasks] = useState(null)
  const [error, setError] = useState(null)

  const load = useCallback(async () => {
    try {
      setTasks(await api.getTasks())
      setError(null)
    } catch (err) {
      setError(err)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const handleComplete = async (task) => {
    try {
      const result = await completeTask(task._id)
      toast.success(`Quest cleared: ${task.title}`, { description: `+${result.reward} XP` })
      await load()
    } catch (err) {
      toast.error(err.message)
    }
  }

  const handleDelete = async (task) => {
    try {
      await api.deleteTask(task._id)
      toast(`Quest abandoned: ${task.title}`)
      await load()
    } catch (err) {
      toast.error(err.message)
    }
  }

  const dailyLeft = tasks?.daily.filter((t) => !t.completedToday).length ?? 0

  return (
    <div className="mx-auto w-full max-w-5xl px-4 pb-16 sm:px-6">
      <PageHeader eyebrow="Quest Log" title="Add a Task" description="Set a quest, choose its reward, then clear it to earn XP." />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,22rem)_1fr]">
        <NewQuestForm onCreated={load} />

        <section className="animate-rise-in [animation-delay:150ms]">
          {error ? (
            <ErrorState error={error} onRetry={load} />
          ) : (
            <Tabs defaultValue="daily">
              <TabsList className="mb-3">
                <TabsTrigger value="daily" className="font-display tracking-widest uppercase">
                  Daily {tasks && <span className="text-primary">{dailyLeft}</span>}
                </TabsTrigger>
                <TabsTrigger value="special" className="font-display tracking-widest uppercase">
                  Special {tasks && <span className="text-primary">{tasks.special.length}</span>}
                </TabsTrigger>
              </TabsList>

              <TabsContent value="daily">
                <QuestList
                  tasks={tasks?.daily}
                  empty={
                    <>
                      No daily quests yet. Set them up in the{' '}
                      <Link to="/admin" className="text-primary underline-offset-4 hover:underline">
                        Admin Board
                      </Link>
                      .
                    </>
                  }
                  onComplete={handleComplete}
                />
                {tasks?.daily.length > 0 && (
                  <p className="mt-3 text-xs text-muted-foreground">Daily quests reset every day.</p>
                )}
              </TabsContent>

              <TabsContent value="special">
                <QuestList
                  tasks={tasks?.special}
                  empty="No special quests open. Create one to get started."
                  onComplete={handleComplete}
                  onDelete={handleDelete}
                />
              </TabsContent>
            </Tabs>
          )}
        </section>
      </div>
    </div>
  )
}

function QuestList({ tasks, empty, onComplete, onDelete }) {
  if (!tasks) {
    return (
      <div className="flex flex-col gap-3">
        {[0, 1, 2].map((i) => <Skeleton key={i} className="h-[72px] rounded-lg" />)}
      </div>
    )
  }
  if (!tasks.length) {
    return <p className="system-panel p-6 text-center text-sm text-muted-foreground">{empty}</p>
  }
  return (
    <ul className="flex flex-col gap-3">
      {tasks.map((t) => (
        <QuestCard
          key={t._id}
          task={t}
          onComplete={() => onComplete(t)}
          onDelete={onDelete && (() => onDelete(t))}
        />
      ))}
    </ul>
  )
}

const PRESETS = [25, 50, 100, 250]

function NewQuestForm({ onCreated }) {
  const [form, setForm] = useState({ title: '', points: 50, description: '' })
  const [saving, setSaving] = useState(false)
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))

  const submit = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      await api.createSpecialTask({ ...form, points: Number(form.points) })
      toast.success('New special quest registered')
      setForm({ title: '', points: 50, description: '' })
      onCreated()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={submit} className="system-panel flex h-fit animate-rise-in flex-col gap-4 p-5 [animation-delay:80ms]">
      <div>
        <h2 className="text-xl font-bold uppercase">New Special Quest</h2>
        <p className="text-xs text-muted-foreground">A one-time quest. You decide what it is worth.</p>
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="title">Quest</Label>
        <Input id="title" required maxLength={120} placeholder="e.g. Finish the Express routing chapter" value={form.title} onChange={set('title')} />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="points">Reward (XP)</Label>
        <Input id="points" type="number" required min={1} max={10000} value={form.points} onChange={set('points')} />
        <div className="flex gap-1.5">
          {PRESETS.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setForm((f) => ({ ...f, points: p }))}
              className="flex-1 rounded-md border border-primary/25 py-1 font-display text-xs font-bold text-primary/80 transition hover:border-primary/60 hover:bg-primary/10 data-[active=true]:border-primary data-[active=true]:bg-primary/15"
              data-active={Number(form.points) === p}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="description">
          Notes <span className="text-muted-foreground">(optional)</span>
        </Label>
        <Textarea id="description" maxLength={500} rows={3} value={form.description} onChange={set('description')} />
      </div>

      <Button type="submit" disabled={saving} className="font-display tracking-widest uppercase">
        {saving ? <Loader2 className="animate-spin" /> : <Plus />} Register Quest
      </Button>
    </form>
  )
}
