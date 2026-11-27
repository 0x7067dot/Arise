/**
 * Levelling rules.
 *
 * Going from level L to L + 1 costs `100 * L` XP, so the curve gets steeper
 * the higher you climb. Total XP needed to *reach* level L is therefore
 * 100 * (1 + 2 + ... + (L - 1)) = 50 * L * (L - 1).
 */

export const RANKS = [
  { rank: 'E', title: 'E-Rank Hunter', minLevel: 1, color: '#9ca3af' },
  { rank: 'D', title: 'D-Rank Hunter', minLevel: 10, color: '#4ade80' },
  { rank: 'C', title: 'C-Rank Hunter', minLevel: 20, color: '#38bdf8' },
  { rank: 'B', title: 'B-Rank Hunter', minLevel: 35, color: '#a78bfa' },
  { rank: 'A', title: 'A-Rank Hunter', minLevel: 50, color: '#f472b6' },
  { rank: 'S', title: 'S-Rank Hunter', minLevel: 75, color: '#fbbf24' },
  { rank: 'N', title: 'National Level Hunter', minLevel: 100, color: '#f87171' },
];

export const xpToNextLevel = (level) => 100 * level;

export const totalXpForLevel = (level) => 50 * level * (level - 1);

export function levelFromXp(totalXp) {
  // Inverse of totalXpForLevel, then floor. Guarded against float drift.
  let level = Math.floor((1 + Math.sqrt(1 + (4 * totalXp) / 50)) / 2);
  while (totalXpForLevel(level + 1) <= totalXp) level += 1;
  while (level > 1 && totalXpForLevel(level) > totalXp) level -= 1;
  return Math.max(1, level);
}

export function rankForLevel(level) {
  return [...RANKS].reverse().find((r) => level >= r.minLevel);
}

export function progressFor(totalXp) {
  const level = levelFromXp(totalXp);
  const xpIntoLevel = totalXp - totalXpForLevel(level);
  const xpForNext = xpToNextLevel(level);
  const current = rankForLevel(level);
  const nextRank = RANKS.find((r) => r.minLevel > level) || null;

  return {
    level,
    totalXp,
    xpIntoLevel,
    xpForNext,
    progress: xpIntoLevel / xpForNext,
    rank: current.rank,
    rankTitle: current.title,
    rankColor: current.color,
    nextRank: nextRank && { rank: nextRank.rank, title: nextRank.title, minLevel: nextRank.minLevel },
  };
}
