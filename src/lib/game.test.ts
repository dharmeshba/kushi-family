import assert from "node:assert/strict";
import { test } from "node:test";
import { board, earns, fill, firstWeekWon, plan, type Result } from "./game.ts";

const days = (...r: Result[]) => r.map((result) => ({ result, earned: result === "green" ? 400 : 0 }));

test("the family waits on a red day, catches up later, and nobody moves back", () => {
  assert.deepEqual(board(days("green", "yellow", "red", "red")), { him: 4, family: 2, saved: 400, dry: 1 });
  assert.deepEqual(board(days("green", "red", "yellow")), { him: 3, family: 3, saved: 400, dry: 1 });
});

test("shared goals come first, then his and hers in turn, and jars run cheapest first", () => {
  const p = plan(["trip", "meal", "scooter", "books"], ["gold", "meal", "paint", "college"], 1200);
  assert.deepEqual(p.jars.map((j) => [j.id, j.who, j.weeks]), [
    ["meal", "both", 1], ["paint", "wife", 5], ["trip", "husband", 24], ["scooter", "husband", 58], ["gold", "wife", 98],
  ]);
  assert.deepEqual(p.later, ["books", "college"]);
});

test("money left over from a full jar starts the next one", () => {
  assert.deepEqual(fill([{ price: 1200 }, { price: 2000 }, { price: 4800 }], 1600), [1200, 400, 0]);
});

test("only a dry day on a usual day saves money", () => {
  const wedAndSunday = [2, 6];
  assert.equal(earns("green", "2026-12-23", wedAndSunday, 400), 400);
  assert.equal(earns("green", "2026-12-27", wedAndSunday, 400), 400);
  assert.equal(earns("green", "2026-12-28", wedAndSunday, 400), 0);
  assert.equal(earns("yellow", "2026-12-23", wedAndSunday, 400), 0);
});

test("the first week is decided on the seventh recorded day, at five green days", () => {
  assert.equal(firstWeekWon(days("green", "green", "green", "green", "green", "green")), null);
  assert.equal(firstWeekWon(days("green", "red", "green", "green", "yellow", "green", "green")), true);
  assert.equal(firstWeekWon(days("green", "red", "green", "green", "yellow", "green", "red", "green")), false);
});
