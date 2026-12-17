import { test } from "node:test";
import assert from "node:assert/strict";
import { gameState, heartsFor, pointsFor, rankFor, starsFor } from "../lib/game.ts";

const at = (n: number) => `2026-12-17T10:00:${String(n).padStart(2, "0")}Z`;

test("stars reward a calm answer and a hint caps them at two", () => {
  assert.equal(starsFor({ correct: true, at: at(1), secondsLeft: 40 }), 3);
  assert.equal(starsFor({ correct: true, at: at(1), secondsLeft: 20 }), 2);
  assert.equal(starsFor({ correct: true, at: at(1), secondsLeft: 3 }), 1);
  assert.equal(starsFor({ correct: true, at: at(1), secondsLeft: 40, hint: true }), 2);
  assert.equal(starsFor({ correct: false, at: at(1), secondsLeft: 40 }), 0);
});

test("points add a time bonus and give a little for trying", () => {
  assert.equal(pointsFor({ correct: true, at: at(1), secondsLeft: 45 }), 190);
  assert.equal(pointsFor({ correct: false, at: at(1) }), 20);
  assert.equal(pointsFor(undefined), 0);
});

test("hearts drop when caught, come back after 3 safe in a row, and refill", () => {
  const results = {
    a: { correct: false, at: at(1) },
    b: { correct: false, at: at(2) },
    c: { correct: true, at: at(3) },
    d: { correct: true, at: at(4) },
    e: { correct: true, at: at(5) },
  };
  assert.equal(heartsFor(results, []), 2);
  assert.equal(heartsFor({ ...results, f: { correct: false, at: at(6) }, g: { correct: false, at: at(7) } }, []), 0);
  assert.equal(heartsFor({ f: { correct: false, at: at(6) } }, [at(9)]), 3);
});

test("ranks climb with points", () => {
  assert.equal(rankFor(0).rank.name, "New eyes");
  assert.equal(rankFor(350).rank.name, "Sharp eyes");
  assert.equal(rankFor(5000).nextRank, null);
  const state = gameState({ results: { a: { correct: true, at: at(1), secondsLeft: 45 } }, call: true, protect: false, refills: [] }, 10);
  assert.equal(state.xp, 340);
  assert.equal(state.stars, 3);
});
