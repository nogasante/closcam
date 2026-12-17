import type { DrillResult } from "./types";

/**
 * The game layer on top of the drills.
 * Everything here is worked out from saved first answers, so it never drifts.
 */

export const LEVEL_SECONDS = 60;
export const MAX_HEARTS = 3;

export type Rank = { name: string; min: number };

export const RANKS: Rank[] = [
  { name: "New eyes", min: 0 },
  { name: "Sharp eyes", min: 300 },
  { name: "Scam spotter", min: 700 },
  { name: "Scam buster", min: 1100 },
  { name: "MoMo guardian", min: 1600 },
];

/** Stars for one level: 0 if caught, then 1 to 3 by how calmly you answered. */
export function starsFor(result: DrillResult | undefined): number {
  if (!result || !result.correct) return 0;
  const left = result.secondsLeft ?? LEVEL_SECONDS;
  let stars = left >= 30 ? 3 : left >= 10 ? 2 : 1;
  if (result.hint) stars = Math.min(stars, 2);
  return stars;
}

/** Points for one level's first answer. */
export function pointsFor(result: DrillResult | undefined): number {
  if (!result) return 0;
  if (!result.correct) return 20;
  const left = Math.max(0, Math.min(LEVEL_SECONDS, result.secondsLeft ?? LEVEL_SECONDS));
  return 100 + left * 2 - (result.hint ? 20 : 0);
}

export const BONUS_POINTS = 150;

export type GameInput = {
  results: Record<string, DrillResult>;
  call: boolean | null;
  protect: boolean;
  refills: string[];
};

export type GameState = {
  xp: number;
  hearts: number;
  stars: number;
  maxStars: number;
  cleared: number;
  caught: number;
  rank: Rank;
  nextRank: Rank | null;
  rankProgress: number;
};

/**
 * Hearts: you start with 3. Getting caught costs one.
 * Three safe answers in a row win one back. Reading the six rules refills all 3.
 */
export function heartsFor(results: Record<string, DrillResult>, refills: string[]): number {
  const events = [
    ...Object.values(results).map((result) => ({ at: result.at, kind: result.correct ? "safe" : "caught" })),
    ...refills.map((at) => ({ at, kind: "refill" })),
  ].sort((a, b) => a.at.localeCompare(b.at));
  let hearts = MAX_HEARTS;
  let streak = 0;
  for (const event of events) {
    if (event.kind === "refill") {
      hearts = MAX_HEARTS;
      streak = 0;
    } else if (event.kind === "caught") {
      hearts = Math.max(0, hearts - 1);
      streak = 0;
    } else {
      streak += 1;
      if (streak % 3 === 0) hearts = Math.min(MAX_HEARTS, hearts + 1);
    }
  }
  return hearts;
}

export function rankFor(xp: number): { rank: Rank; nextRank: Rank | null; rankProgress: number } {
  let index = 0;
  RANKS.forEach((rank, i) => {
    if (xp >= rank.min) index = i;
  });
  const rank = RANKS[index] ?? RANKS[0];
  const nextRank = RANKS[index + 1] ?? null;
  const rankProgress = nextRank ? (xp - rank.min) / (nextRank.min - rank.min) : 1;
  return { rank, nextRank, rankProgress: Math.max(0, Math.min(1, rankProgress)) };
}

export function gameState(input: GameInput, totalLevels: number): GameState {
  const values = Object.values(input.results);
  const xp =
    values.reduce((sum, result) => sum + pointsFor(result), 0) +
    (input.call === true ? BONUS_POINTS : input.call === false ? 20 : 0) +
    (input.protect ? BONUS_POINTS : 0);
  const stars = values.reduce((sum, result) => sum + starsFor(result), 0);
  return {
    xp,
    hearts: heartsFor(input.results, input.refills),
    stars,
    maxStars: totalLevels * 3,
    cleared: values.filter((result) => result.correct).length,
    caught: values.filter((result) => !result.correct).length,
    ...rankFor(xp),
  };
}

export type Trophy = { id: string; name: string; detail: string; earned: boolean };

export function trophiesFor(input: GameInput, totalLevels: number): Trophy[] {
  const values = Object.values(input.results);
  const cleared = values.filter((result) => result.correct).length;
  return [
    { id: "first", name: "First level", detail: "Play any level", earned: values.length > 0 },
    { id: "calm", name: "Cool head", detail: "Get 3 stars on a level", earned: values.some((result) => starsFor(result) === 3) },
    { id: "five", name: "Halfway safe", detail: "Stay safe in 5 levels", earned: cleared >= 5 },
    { id: "all", name: "Untouchable", detail: `Stay safe in all ${totalLevels} levels`, earned: cleared >= totalLevels },
    { id: "call", name: "Hung up", detail: "Hang up on the fake call", earned: input.call === true },
    { id: "lock", name: "Locked in", detail: "Lock your WhatsApp", earned: input.protect },
  ];
}
