import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { api } from '@/lib/api'

const PlayerContext = createContext(null)

export function PlayerProvider({ children }) {
  const [player, setPlayer] = useState(null)
  const [error, setError] = useState(null)
  // Set when a quest clear pushes the player up a level; drives the level-up dialog
  const [levelUp, setLevelUp] = useState(null)

  const refresh = useCallback(async () => {
    try {
      setPlayer(await api.getPlayer())
      setError(null)
    } catch (err) {
      setError(err)
    }
  }, [])

  useEffect(() => {
    refresh()
  }, [refresh])

  /** Clears a quest and applies the server's result to local state. */
  const completeTask = useCallback(async (id) => {
    const result = await api.completeTask(id)
    setPlayer(result.player)
    if (result.leveledUp) {
      setLevelUp({ from: result.levelBefore, to: result.levelAfter, rankedUp: result.rankedUp, player: result.player })
    }
    return result
  }, [])

  const rename = useCallback(async (name) => setPlayer(await api.renamePlayer(name)), [])

  return (
    <PlayerContext.Provider
      value={{ player, error, refresh, completeTask, rename, levelUp, dismissLevelUp: () => setLevelUp(null) }}
    >
      {children}
    </PlayerContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function usePlayer() {
  const ctx = useContext(PlayerContext)
  if (!ctx) throw new Error('usePlayer must be used inside <PlayerProvider>')
  return ctx
}
