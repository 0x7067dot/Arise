export function PageHeader({ eyebrow, title, description, children }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4 animate-rise-in">
      <div>
        {eyebrow && (
          <p className="font-display text-xs font-bold tracking-[0.35em] text-primary/70 uppercase">[ {eyebrow} ]</p>
        )}
        <h1 className="mt-1 text-3xl font-bold uppercase sm:text-4xl">{title}</h1>
        {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
      </div>
      {children}
    </div>
  )
}
