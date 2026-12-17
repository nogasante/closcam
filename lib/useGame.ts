"use client";

import { gameState, trophiesFor, type GameInput } from "./game";
import { useExtras, useProgress, useRefills } from "./storage";

export function useGameInput(): GameInput {
  const progress = useProgress();
  const extras = useExtras();
  const refills = useRefills();
  return { results: progress.results, call: extras.call, protect: extras.protect, refills };
}

export function useGame(totalLevels = 10) {
  const input = useGameInput();
  return {
    input,
    state: gameState(input, totalLevels),
    trophies: trophiesFor(input, totalLevels),
  };
}
