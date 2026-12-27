export type Level = 1 | 2 | 3;
export type RoundResult = 'strong' | 'steady' | 'tricky';

const ROUNDS_TO_CHANGE = 2;

/**
 * Moves one level up after two strong rounds in a row, or one level down after two tricky ones.
 * `recent` holds results since the last level change, so a new level always gets a fair try.
 */
export function nextDifficulty(level: Level, recent: readonly RoundResult[], result: RoundResult): { level: Level; recent: RoundResult[] } {
  const results = [...recent, result].slice(-ROUNDS_TO_CHANGE);
  const allAre = (wanted: RoundResult) => results.length === ROUNDS_TO_CHANGE && results.every(r => r === wanted);
  if (allAre('strong') && level < 3) return { level: (level + 1) as Level, recent: [] };
  if (allAre('tricky') && level > 1) return { level: (level - 1) as Level, recent: [] };
  return { level, recent: results };
}
