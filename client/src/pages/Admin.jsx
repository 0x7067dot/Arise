import { useCallback, useEffect, useState } from 'react'
import { KeyRound, Loader2, LogOut, Plus, Save, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { api, adminKey } from '@/lib/api'
import { PageHeader } from '@/components/PageHeader'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'

export default function Admin() {
  // null = checking a saved key, false = locked, true = unlocked
  const [authed, setAuthed] = useState(() => (adminKey.get() ? null : false))

  useEffect(() => {
    if (!adminKey.get()) return
    api.admin.verify().then(() => setAuthed(true)).catch(() => { adminKey.clear(); setAuthed(false) })
  }, [])

  const logout = () => { adminKey.clear(); setAuthed(false) }

  return (
    <div className="mx-auto w-full max-w-3xl px-4 pb-16 sm:px-6">
      <PageHeader eyebrow="Restricted" title="Admin Board" description="Define daily quests and how much XP each one is worth.">
        {authed && (
          <Button variant="ghost" size="sm" onClick={logout}>
            <LogOut /> Lock
          </Button>
        )}
      </PageHeader>
      {authed === null ? <Skeleton className="h-40 rounded-lg" /> : authed ? <DailyManager onUnauthorized={logout} /> : <KeyGate onSuccess={() => setAuthed(true)} />}
    </div>
  )
}

function KeyGate({ onSuccess }) {
  const [key, setKey] = useState('')
  const [checking, setChecking] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setChecking(true)
    adminKey.set(key)
    try {
      await api.admin.verify()
      onSuccess()
    } catch (err) {
      adminKey.clear()
      toast.error(err.status === 401 ? 'Access denied: invalid admin key' : err.message)
    } finally {
      setChecking(false)
    }
  }

  return (
    <form onSubmit={submit} className="system-panel mx-auto flex max-w-sm animate-rise-in flex-col gap-4 p-6">
      <KeyRound className="size-6 text-primary" />
      <div className="flex flex-col gap-2">
        <Label htmlFor="admin-key">Admin key</Label>
        <Input id="admin-key" type="password" required autoFocus value={key} onChange={(e) => setKey(e.target.value)} />
        <p className="text-xs text-muted-foreground">The ADMIN_KEY value from server/.env</p>
      </div>
      <Button type="submit" disabled={checking} className="font-display tracking-widest uppercase">
        {checking && <Loader2 className="animate-spin" />} Enter
      </Button>
    </form>
  )
}

function DailyManager({ onUnauthorized }) {
  const [tasks, setTasks] = useState(null)

  const handle = useCallback(
    async (promise, success) => {
      try {
        const result = await promise
        if (success) toast.success(success)
        return result
      } catch (err) {
        if (err.status === 401) onUnauthorized()
        toast.error(err.message)
        throw err
      }
    },
    [onUnauthorized],
  )

  const load = useCallback(() => handle(api.admin.listDaily()).then(setTasks).catch(() => {}), [handle])
  useEffect(() => { load() }, [load])

  return (
    <div className="flex flex-col gap-6">
      <CreateDaily onCreate={(t) => handle(api.admin.createDaily(t), 'Daily quest created').then(load)} />

      <section className="animate-rise-in [animation-delay:120ms]">
        <h2 className="mb-3 font-display text-sm font-bold tracking-[0.2em] text-muted-foreground uppercase">
          Daily quests {tasks && `(${tasks.length})`}
        </h2>
        {!tasks ? (
          <div className="flex flex-col gap-2">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-16 rounded-lg" />)}</div>
        ) : !tasks.length ? (
          <p className="system-panel p-6 text-center text-sm text-muted-foreground">No daily quests defined yet.</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {tasks.map((t) => (
              <DailyRow
                key={t._id}
                task={t}
                onSave={(updates) => handle(api.admin.updateDaily(t._id, updates), 'Saved').then(load)}
                onDelete={() => handle(api.admin.deleteDaily(t._id), 'Daily quest deleted').then(load)}
              />
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}

function CreateDaily({ onCreate }) {
  const [title, setTitle] = useState('')
  const [points, setPoints] = useState(50)
  const [saving, setSaving] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      await onCreate({ title, points: Number(points) })
      setTitle('')
      setPoints(50)
    } catch { /* toast already shown */ } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={submit} className="system-panel flex animate-rise-in flex-col gap-3 p-5 sm:flex-row sm:items-end [animation-delay:60ms]">
      <div className="flex flex-1 flex-col gap-2">
        <Label htmlFor="daily-title">New daily quest</Label>
        <Input id="daily-title" required maxLength={120} placeholder="e.g. 100 push-ups" value={title} onChange={(e) => setTitle(e.target.value)} />
      </div>
      <div className="flex flex-col gap-2 sm:w-28">
        <Label htmlFor="daily-points">XP</Label>
        <Input id="daily-points" type="number" required min={1} max={10000} value={points} onChange={(e) => setPoints(e.target.value)} />
      </div>
      <Button type="submit" disabled={saving}>
        {saving ? <Loader2 className="animate-spin" /> : <Plus />} Add
      </Button>
    </form>
  )
}

function DailyRow({ task, onSave, onDelete }) {
  const [title, setTitle] = useState(task.title)
  const [points, setPoints] = useState(task.points)
  const [busy, setBusy] = useState(false)
  const dirty = title.trim() !== task.title || Number(points) !== task.points

  const run = async (fn) => {
    setBusy(true)
    try { await fn() } catch { /* toast already shown */ } finally { setBusy(false) }
  }

  return (
    <li className={cn('system-panel flex flex-wrap items-center gap-3 p-3', !task.active && 'opacity-60')}>
      <Switch
        checked={task.active}
        disabled={busy}
        onCheckedChange={(active) => run(() => onSave({ active }))}
        aria-label={task.active ? 'Pause quest' : 'Resume quest'}
      />
      <Input value={title} onChange={(e) => setTitle(e.target.value)} className="min-w-40 flex-1" aria-label="Title" />
      <div className="flex items-center gap-1.5">
        <Input type="number" min={1} max={10000} value={points} onChange={(e) => setPoints(e.target.value)} className="w-24" aria-label="XP reward" />
        <span className="font-display text-xs text-muted-foreground">XP</span>
      </div>
      <Button size="sm" variant={dirty ? 'default' : 'outline'} disabled={!dirty || busy} onClick={() => run(() => onSave({ title: title.trim(), points: Number(points) }))}>
        <Save /> Save
      </Button>
      <Button size="icon-sm" variant="ghost" disabled={busy} onClick={() => run(onDelete)} aria-label={`Delete ${task.title}`} className="text-muted-foreground hover:text-destructive">
        <Trash2 />
      </Button>
    </li>
  )
}
