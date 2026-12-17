import assert from "node:assert/strict";
import test from "node:test";
import {
  BreadProcess,
  breadStage,
} from "../src/game/progression/BreadProcess.js";

const minute = 60_000;

test("a regular task kneads for half, proofs, then bakes for the final five minutes", () => {
  const process = new BreadProcess(20 * minute);

  assert.equal(process.kneadingDurationMs, 10 * minute);
  assert.equal(process.bakeStartMs, 15 * minute);
  assert.equal(process.bakingDurationMs, 5 * minute);
  assert.equal(process.getSnapshot(0).stage, breadStage.kneading);
  assert.equal(process.getSnapshot(10 * minute).stage, breadStage.fermenting);
  assert.equal(process.getSnapshot(15 * minute).stage, breadStage.baking);
});

test("a five-minute task starts baking at ninety percent", () => {
  const process = new BreadProcess(5 * minute);

  assert.equal(process.kneadingDurationMs, 2.5 * minute);
  assert.equal(process.bakeStartMs, 4.5 * minute);
  assert.equal(process.getSnapshot(4.5 * minute).stage, breadStage.baking);
});

test("a short task keeps kneading first when the five-minute bake window overlaps", () => {
  const process = new BreadProcess(8 * minute);

  assert.equal(process.kneadingDurationMs, 4 * minute);
  assert.equal(process.bakeStartMs, 4 * minute);
  assert.equal(process.fermentingDurationMs, 0);
  assert.equal(process.getSnapshot(4 * minute).stage, breadStage.baking);
});

test("baking progress completes at the target and remains in baking overtime", () => {
  const process = new BreadProcess(20 * minute);

  assert.equal(process.getSnapshot(20 * minute).progress, 1);
  assert.equal(
    process.getSnapshot(21 * minute).bakingOverrunMs,
    minute,
  );
  assert.equal(process.getSnapshot(21 * minute).stage, breadStage.baking);
});

test("bread process rejects invalid durations", () => {
  assert.throws(() => new BreadProcess(0), RangeError);
  assert.throws(() => new BreadProcess(1.5), RangeError);
  assert.throws(() => new BreadProcess(minute).getSnapshot(-1), RangeError);
});
