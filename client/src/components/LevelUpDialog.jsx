import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { RankBadge } from '@/components/RankBadge'
import { usePlayer } from '@/context/PlayerContext'

/** The System's "You have levelled up" notification. */
export function LevelUpDialog() {
  const { levelUp, dismissLevelUp } = usePlayer()
  const p = levelUp?.player

  return (
    <Dialog open={!!levelUp} onOpenChange={(open) => !open && dismissLevelUp()}>
      <DialogContent showCloseButton={false} className="system-panel max-w-sm border-primary/40 text-center sm:max-w-sm">
        <p className="font-display text-xs font-bold tracking-[0.35em] text-primary/80 uppercase">[ Notification ]</p>
        <DialogTitle className="font-display text-3xl font-bold tracking-[0.12em] text-glow uppercase">
          Level Up!
        </DialogTitle>
        <DialogDescription asChild>
          <div className="flex flex-col items-center gap-4 text-foreground">
            <div className="flex items-baseline gap-4 font-display font-bold">
              <span className="text-3xl text-muted-foreground">{levelUp?.from}</span>
              <span className="text-primary">→</span>
              <span className="text-6xl text-primary text-glow">{levelUp?.to}</span>
            </div>
            {levelUp?.rankedUp && p && (
              <div className="flex flex-col items-center gap-2">
                <span className="text-sm text-muted-foreground">Your rank has been re-evaluated.</span>
                <RankBadge rank={p.rank} title={p.rankTitle} color={p.rankColor} />
              </div>
            )}
          </div>
        </DialogDescription>
        <Button onClick={dismissLevelUp} className="mt-2 font-display tracking-widest uppercase">
          Accept
        </Button>
      </DialogContent>
    </Dialog>
  )
}
