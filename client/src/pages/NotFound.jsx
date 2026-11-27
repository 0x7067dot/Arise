import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'

export default function NotFound() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4 p-6 text-center">
      <p className="font-display text-xs font-bold tracking-[0.35em] text-primary/70 uppercase">[ Warning ]</p>
      <h1 className="text-4xl font-bold uppercase">Unknown Dungeon</h1>
      <p className="text-sm text-muted-foreground">This gate leads nowhere.</p>
      <Button asChild variant="outline"><Link to="/">Return</Link></Button>
    </div>
  )
}
