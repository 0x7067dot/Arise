import { TriangleAlert } from 'lucide-react'
import { Button } from '@/components/ui/button'

export function ErrorState({ error, onRetry }) {
  return (
    <div className="system-panel mx-auto flex max-w-md flex-col items-center gap-3 p-6 text-center">
      <TriangleAlert className="size-6 text-destructive" />
      <p className="font-display text-lg font-bold uppercase">System Error</p>
      <p className="text-sm text-muted-foreground">{error?.message || 'Something went wrong.'}</p>
      {onRetry && (
        <Button variant="outline" size="sm" onClick={onRetry}>
          Retry
        </Button>
      )}
    </div>
  )
}
