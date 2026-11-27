import { useMemo, useState } from 'react'

const DAY = 24 * 60 * 60 * 1000
const fmtKey = (d) => d.toLocaleDateString('en-CA')
const fmtShort = (key) => new Date(`${key}T00:00:00`).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })

/** Single-series bar chart of XP earned per day. Bars grow from the baseline; hover for exact values. */
export function XpChart({ rows, days = 14 }) {
  const [hover, setHover] = useState(null)

  const data = useMemo(() => {
    const byDate = Object.fromEntries(rows.map((r) => [r.date, r]))
    return Array.from({ length: days }, (_, i) => {
      const key = fmtKey(new Date(Date.now() - (days - 1 - i) * DAY))
      return { date: key, xp: byDate[key]?.xp || 0, cleared: byDate[key]?.cleared || 0 }
    })
  }, [rows, days])

  const max = Math.max(...data.map((d) => d.xp), 1)
  const total = data.reduce((s, d) => s + d.xp, 0)

  return (
    <figure className="system-panel p-5">
      <figcaption className="mb-4 flex items-baseline justify-between">
        <span className="font-display text-sm font-bold tracking-[0.2em] uppercase">XP per day · last {days} days</span>
        <span className="font-display text-sm text-muted-foreground">{total} XP</span>
      </figcaption>

      <div className="relative">
        {/* Tooltip */}
        {hover !== null && (
          <div
            className="pointer-events-none absolute -top-2 z-10 -translate-x-1/2 -translate-y-full rounded-md border border-border bg-popover px-2.5 py-1.5 text-xs whitespace-nowrap shadow-lg"
            style={{ left: `${((hover + 0.5) / data.length) * 100}%` }}
          >
            <p className="text-muted-foreground">{fmtShort(data[hover].date)}</p>
            <p className="font-medium text-foreground">
              {data[hover].xp} XP · {data[hover].cleared} {data[hover].cleared === 1 ? 'quest' : 'quests'}
            </p>
          </div>
        )}

        <div className="flex h-32 items-end gap-[2px] border-b border-border" onMouseLeave={() => setHover(null)}>
          {data.map((d, i) => (
            <div
              key={d.date}
              className="flex h-full flex-1 items-end"
              onMouseEnter={() => setHover(i)}
              onFocus={() => setHover(i)}
              onBlur={() => setHover(null)}
              tabIndex={0}
              aria-label={`${fmtShort(d.date)}: ${d.xp} XP`}
            >
              <div
                className="w-full rounded-t-[4px] bg-primary transition-[height,opacity] duration-700 ease-out"
                style={{
                  height: d.xp ? `${Math.max(4, (d.xp / max) * 100)}%` : '0%',
                  opacity: hover === null || hover === i ? 1 : 0.45,
                }}
              />
            </div>
          ))}
        </div>
        <div className="mt-1.5 flex justify-between text-[11px] text-muted-foreground">
          <span>{fmtShort(data[0].date)}</span>
          <span>Today</span>
        </div>
      </div>

      {/* Table view for screen readers */}
      <table className="sr-only">
        <caption>XP earned per day</caption>
        <thead><tr><th>Date</th><th>XP</th><th>Quests</th></tr></thead>
        <tbody>
          {data.map((d) => <tr key={d.date}><td>{d.date}</td><td>{d.xp}</td><td>{d.cleared}</td></tr>)}
        </tbody>
      </table>
    </figure>
  )
}
