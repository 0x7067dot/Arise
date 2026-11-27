import { Player } from '../models/Player.js';
import { RANKS, progressFor, totalXpForLevel } from '../utils/leveling.js';

/** GET /api/roadmap — every rank with the XP needed to reach it, plus the player's position. */
export async function getRoadmap(req, res) {
  const player = await Player.getSingleton();
  const current = progressFor(player.totalXp);

  const ranks = RANKS.map((r, i) => {
    const next = RANKS[i + 1];
    return {
      ...r,
      maxLevel: next ? next.minLevel - 1 : null,
      xpRequired: totalXpForLevel(r.minLevel),
      unlocked: current.level >= r.minLevel,
      current: current.rank === r.rank,
    };
  });

  res.json({ current, ranks });
}
